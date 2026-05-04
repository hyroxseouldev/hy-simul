import { CreateRaceForm } from "./create-race-form";
import { RaceTimerCard } from "./race-timer-card";

import type { RaceCard } from "@/model/race/race.types";

type RaceBoardProps = {
  hasSession: boolean;
  races: RaceCard[];
};

export function RaceBoard({ hasSession, races }: RaceBoardProps) {
  const runningCount = races.filter((race) => race.status === "running").length;

  return (
    <div className="space-y-6">
      <div className="ml-auto flex w-fit flex-col gap-3 rounded-2xl bg-card/80 p-4 text-card-foreground shadow-sm ring-1 ring-border sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold">Simulation Cards</h2>
          <p className="text-sm text-muted-foreground">실행 중 {runningCount}/10</p>
        </div>
        <CreateRaceForm disabled={!hasSession} runningCount={runningCount} />
      </div>
      {races.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card/80 px-6 py-16 text-center text-card-foreground">
          <h2 className="text-xl font-semibold">아직 생성된 보드가 없습니다.</h2>
          <p className="mt-2 text-sm text-muted-foreground">이름과 디비전을 입력하면 HYROX 시뮬레이션 타임랩이 시작됩니다.</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {races.map((race) => (
            <RaceTimerCard key={race.id} race={race} />
          ))}
        </div>
      )}
    </div>
  );
}
