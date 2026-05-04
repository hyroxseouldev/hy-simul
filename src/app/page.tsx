import { connection } from "next/server";

import { AuthBootstrap } from "@/components/shared/auth-bootstrap";
import { RaceBoard } from "@/components/shared/race-board";
import { createClient } from "@/lib/supabase/server";
import { createSupabaseRaceRepository } from "@/model/race/supabase-race.repository";

export default async function Home() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const races = user ? await createSupabaseRaceRepository(supabase).listByCurrentUser() : [];

  return (
    <main className="flex-1 bg-[radial-gradient(circle_at_top_left,var(--muted),transparent_34%),linear-gradient(135deg,var(--background),var(--muted))] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <section className="rounded-3xl bg-primary px-6 py-8 text-primary-foreground shadow-xl sm:px-8 lg:px-10">
          <div className="max-w-4xl">
            <p className="text-sm font-medium uppercase tracking-[0.32em] text-primary-foreground/60">Split.IO</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">HYROX 타임랩을 한 화면에서 병렬 기록하세요.</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-primary-foreground/75">
              Run 구간 사이의 Ski, Sled Push, Sled Pull, Burpee Broad Jump, Rowing, Farmers Carry, Lunges, Wall Balls In/Out을 순서대로 체크합니다.
            </p>
          </div>
        </section>

        <AuthBootstrap hasSession={Boolean(user)} />
        <RaceBoard hasSession={Boolean(user)} races={races} />
      </div>
    </main>
  );
}
