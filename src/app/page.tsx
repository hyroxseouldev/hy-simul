import { connection } from "next/server";

import { AuthBootstrap } from "@/components/shared/auth-bootstrap";
import { RaceBoard } from "@/components/shared/race-board";
import { createClient } from "@/lib/supabase/server";
import { getAccountMode, getRaceLimit } from "@/model/auth/auth-mode";
import { createSupabaseRaceRepository } from "@/model/race/supabase-race.repository";

export default async function Home() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const accountMode = getAccountMode(user);
  const runningLimit = getRaceLimit(accountMode);
  const races = user ? await createSupabaseRaceRepository(supabase).listByCurrentUser() : [];

  return (
    <main className="flex-1 bg-background px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <AuthBootstrap hasSession={Boolean(user)} />
        <RaceBoard accountMode={accountMode} hasSession={Boolean(user)} races={races} runningLimit={runningLimit} />
      </div>
    </main>
  );
}
