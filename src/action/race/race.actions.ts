"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { getAccountMode, getRaceLimit } from "@/model/auth/auth-mode";
import { HYROX_AGE_GROUPS, HYROX_DIVISIONS } from "@/model/race/hyrox-laps";
import { createSupabaseRaceRepository } from "@/model/race/supabase-race.repository";

export type RaceActionState = {
  error?: string;
  success?: string;
  requiresMember?: boolean;
};

const DIVISIONS = new Set<string>(HYROX_DIVISIONS);
const AGE_GROUPS = new Set<string>(HYROX_AGE_GROUPS);

async function getRaceRepository() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("익명 세션을 준비 중입니다. 잠시 후 다시 시도해주세요.");
  }

  const mode = getAccountMode(user);

  return { mode, repository: createSupabaseRaceRepository(supabase), runningLimit: getRaceLimit(mode), userId: user.id };
}

export async function createRaceAction(_prevState: RaceActionState, formData: FormData): Promise<RaceActionState> {
  try {
    const name = String(formData.get("name") ?? "").trim();
    const division = String(formData.get("division") ?? "").trim();
    const ageGroup = String(formData.get("ageGroup") ?? "").trim();

    if (name.length < 2) {
      return { error: "이름은 2자 이상 입력해주세요." };
    }

    if (!DIVISIONS.has(division)) {
      return { error: "디비전을 선택해주세요." };
    }

    if (!AGE_GROUPS.has(ageGroup)) {
      return { error: "Age Group을 선택해주세요." };
    }

    const { mode, repository, runningLimit, userId } = await getRaceRepository();
    await repository.create({ ageGroup, division, name, runningLimit, userId });
    revalidatePath("/");

    return { success: mode === "guest" ? "비회원 레이스가 시작되었습니다. 회원가입하면 5개까지 실행하고 기록도 저장됩니다." : "레이스가 생성되었습니다." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "레이스를 생성하지 못했습니다." };
  }
}

export async function recordLapAction(_prevState: RaceActionState, formData: FormData): Promise<RaceActionState> {
  try {
    const raceId = String(formData.get("raceId") ?? "");
    const { repository } = await getRaceRepository();

    await repository.recordNextLap(raceId);
    revalidatePath("/");

    return { success: "랩 타임이 기록되었습니다." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "랩 타임을 기록하지 못했습니다." };
  }
}

export async function pauseRaceAction(_prevState: RaceActionState, formData: FormData): Promise<RaceActionState> {
  try {
    const raceId = String(formData.get("raceId") ?? "");
    const { repository } = await getRaceRepository();

    await repository.pause(raceId);
    revalidatePath("/");

    return { success: "레이스 타이머가 정지되었습니다." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "타이머를 정지하지 못했습니다." };
  }
}

export async function resumeRaceAction(_prevState: RaceActionState, formData: FormData): Promise<RaceActionState> {
  try {
    const raceId = String(formData.get("raceId") ?? "");
    const { repository } = await getRaceRepository();

    await repository.resume(raceId);
    revalidatePath("/");

    return { success: "레이스 타이머가 재개되었습니다." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "타이머를 재개하지 못했습니다." };
  }
}

export async function finishRaceAction(_prevState: RaceActionState, formData: FormData): Promise<RaceActionState> {
  try {
    const raceId = String(formData.get("raceId") ?? "");
    const { repository } = await getRaceRepository();

    await repository.finish(raceId);
    revalidatePath("/");
    revalidatePath("/mypage");

    return { success: "레이스가 종료되었습니다." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "레이스를 종료하지 못했습니다." };
  }
}

export async function saveFinishedRaceAction(_prevState: RaceActionState, formData: FormData): Promise<RaceActionState> {
  try {
    const raceId = String(formData.get("raceId") ?? "");
    const { mode, repository } = await getRaceRepository();

    if (mode !== "member") {
      return { error: "회원가입 후 완료 기록을 저장할 수 있습니다.", requiresMember: true };
    }

    await repository.saveFinished(raceId);
    revalidatePath("/");
    revalidatePath("/mypage");

    return { success: "완료 기록이 My Page에 저장되었습니다." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "완료 기록을 저장하지 못했습니다." };
  }
}

export async function deleteRaceAction(_prevState: RaceActionState, formData: FormData): Promise<RaceActionState> {
  try {
    const raceId = String(formData.get("raceId") ?? "");
    const { repository } = await getRaceRepository();

    await repository.delete(raceId);
    revalidatePath("/");

    return { success: "레이스가 삭제되었습니다." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "레이스를 삭제하지 못했습니다." };
  }
}
