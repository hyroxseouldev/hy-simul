"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

export type AuthActionState = {
  error?: string;
  success?: string;
  needsEmailConfirmation?: boolean;
};

function readCredentials(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email.includes("@")) {
    return { error: "올바른 이메일을 입력해주세요." };
  }

  if (password.length < 6) {
    return { error: "비밀번호는 6자 이상 입력해주세요." };
  }

  return { email, password };
}

const GENDERS = new Set(["male", "female", "prefer_not_to_say"]);

function readSignUpProfile(formData: FormData) {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const gender = String(formData.get("gender") ?? "").trim();
  const birthDate = String(formData.get("birthDate") ?? "").trim();
  const trainingCenter = String(formData.get("trainingCenter") ?? "").trim();
  const privacyRequiredAgreed = formData.get("privacyRequiredAgreed") === "on";
  const marketingOptionalAgreed = formData.get("marketingOptionalAgreed") === "on";

  if (fullName.length < 2) {
    return { error: "이름은 2자 이상 입력해주세요." };
  }

  if (phone.length < 9) {
    return { error: "휴대폰번호를 입력해주세요." };
  }

  if (!GENDERS.has(gender)) {
    return { error: "성별을 선택해주세요." };
  }

  if (!birthDate || Number.isNaN(new Date(birthDate).getTime())) {
    return { error: "생년월일을 입력해주세요." };
  }

  if (!privacyRequiredAgreed) {
    return { error: "개인정보처리방침 동의는 필수입니다." };
  }

  return {
    birthDate,
    fullName,
    gender,
    marketingOptionalAgreed,
    phone,
    privacyRequiredAgreed,
    trainingCenter: trainingCenter || null,
  };
}

async function upsertMemberProfile(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, formData: FormData) {
  const profile = readSignUpProfile(formData);

  if ("error" in profile) {
    return { error: profile.error };
  }

  const now = new Date().toISOString();
  const { error } = await supabase.from("member_profiles").upsert({
    user_id: userId,
    full_name: profile.fullName,
    phone: profile.phone,
    gender: profile.gender,
    birth_date: profile.birthDate,
    training_center: profile.trainingCenter,
    privacy_required_agreed_at: now,
    marketing_optional_agreed_at: profile.marketingOptionalAgreed ? now : null,
    updated_at: now,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function signUpAction(_prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  try {
    const credentials = readCredentials(formData);

    if ("error" in credentials) {
      return { error: credentials.error };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      return { error: userError.message };
    }

    if (user?.is_anonymous) {
      const profileResult = await upsertMemberProfile(supabase, user.id, formData);

      if ("error" in profileResult) {
        return { error: profileResult.error };
      }

      const { error } = await supabase.auth.updateUser({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) {
        return { error: error.message };
      }

      revalidatePath("/", "layout");

      return {
        success: "이메일 인증이 필요합니다.",
        needsEmailConfirmation: true,
      };
    }

    const { data, error } = await supabase.auth.signUp({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/", "layout");

    if (data.user && data.session) {
      const profileResult = await upsertMemberProfile(supabase, data.user.id, formData);

      if ("error" in profileResult) {
        return { error: profileResult.error };
      }
    }

    if (!data.session) {
      return {
        success: "이메일 인증이 필요합니다.",
        needsEmailConfirmation: true,
      };
    }

    return { success: "회원가입이 완료되었습니다." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "회원가입에 실패했습니다." };
  }
}

export async function signInAction(_prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  try {
    const credentials = readCredentials(formData);

    if ("error" in credentials) {
      return { error: credentials.error };
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/", "layout");

    return { success: "로그인되었습니다." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "로그인에 실패했습니다." };
  }
}

export async function signOutAction(): Promise<AuthActionState> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/", "layout");

    return { success: "로그아웃되었습니다." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "로그아웃에 실패했습니다." };
  }
}
