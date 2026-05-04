"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { HYROX_DIVISIONS } from "@/model/race/hyrox-laps";
import { createSupabaseRaceRepository } from "@/model/race/supabase-race.repository";

export type RaceActionState = {
  error?: string;
  success?: string;
};

const DIVISIONS = new Set<string>(HYROX_DIVISIONS);

async function getRaceRepository() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("익명 세션을 준비 중입니다. 잠시 후 다시 시도해주세요.");
  }

  return { repository: createSupabaseRaceRepository(supabase), userId: user.id };
}

export async function createRaceAction(_prevState: RaceActionState, formData: FormData): Promise<RaceActionState> {
  try {
    const name = String(formData.get("name") ?? "").trim();
    const division = String(formData.get("division") ?? "").trim();

    if (name.length < 2) {
      return { error: "이름은 2자 이상 입력해주세요." };
    }

    if (!DIVISIONS.has(division)) {
      return { error: "디비전을 선택해주세요." };
    }

    const { repository, userId } = await getRaceRepository();
    await repository.create({ division, name, userId });
    revalidatePath("/");

    return { success: "레이스 카드가 생성되었습니다." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "카드를 생성하지 못했습니다." };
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

export async function deleteRaceAction(_prevState: RaceActionState, formData: FormData): Promise<RaceActionState> {
  try {
    const raceId = String(formData.get("raceId") ?? "");
    const { repository } = await getRaceRepository();

    await repository.delete(raceId);
    revalidatePath("/");

    return { success: "레이스 카드가 삭제되었습니다." };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "카드를 삭제하지 못했습니다." };
  }
}
