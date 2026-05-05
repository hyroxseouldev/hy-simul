"use client";

import { Grid3X3, Rows3 } from "lucide-react";
import { useState } from "react";

import { CreateRaceForm } from "./create-race-form";
import { RaceTimerCard } from "./race-timer-card";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import type { RaceCard } from "@/model/race/race.types";

type RaceBoardProps = {
  hasSession: boolean;
  races: RaceCard[];
};

export function RaceBoard({ hasSession, races }: RaceBoardProps) {
  const [layout, setLayout] = useState<"single" | "grid">("grid");
  const runningCount = races.filter((race) => race.status === "running").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            aria-label="카드 정렬 선택"
            onValueChange={(value) => {
              if (value === "single" || value === "grid") {
                setLayout(value);
              }
            }}
            type="single"
            value={layout}
            variant="outline"
          >
            <ToggleGroupItem
              aria-label="1열 보기"
              className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:shadow-sm"
              value="single"
            >
              <Rows3 />
            </ToggleGroupItem>
            <ToggleGroupItem
              aria-label="3열 보기"
              className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:shadow-sm"
              value="grid"
            >
              <Grid3X3 />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <span className="text-sm font-medium text-muted-foreground">실행 중 {runningCount}/10</span>
        <CreateRaceForm disabled={!hasSession} runningCount={runningCount} />
      </div>
      {races.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card/80 px-6 py-16 text-center text-card-foreground">
          <h2 className="text-xl font-semibold">아직 생성된 보드가 없습니다.</h2>
          <p className="mt-2 text-sm text-muted-foreground">이름과 디비전을 입력하면 HYROX 시뮬레이션 타임랩이 시작됩니다.</p>
        </div>
      ) : (
        <div className={cn("grid items-start gap-4", layout === "single" ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3")}>
          {races.map((race) => (
            <RaceTimerCard key={race.id} race={race} />
          ))}
        </div>
      )}
    </div>
  );
}
