"use client";

import { Grid3X3, Rows3 } from "lucide-react";
import { useState } from "react";

import { CreateRaceForm } from "./create-race-form";
import { RaceTimerCard } from "./race-timer-card";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import type { AccountMode } from "@/model/auth/auth-mode";
import type { RaceCard } from "@/model/race/race.types";

type RaceBoardProps = {
  accountMode: AccountMode;
  hasSession: boolean;
  races: RaceCard[];
  runningLimit: number;
};

export function RaceBoard({ accountMode, hasSession, races, runningLimit }: RaceBoardProps) {
  const [layout, setLayout] = useState<"single" | "grid">("grid");
  const cardCount = races.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            aria-label="레이스 정렬 선택"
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
        <span className="text-sm font-medium text-muted-foreground">레이스 {cardCount}/{runningLimit}</span>
        {accountMode === "guest" ? <span className="text-xs text-muted-foreground">회원가입하면 5개 + 기록 저장</span> : null}
        <CreateRaceForm cardCount={cardCount} disabled={!hasSession} mode={accountMode} runningLimit={runningLimit} />
      </div>
      {races.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card/80 px-6 py-10 text-card-foreground">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-xl font-semibold">사용 방법</h2>
            <ol className="mt-5 grid gap-3 text-sm text-muted-foreground">
              <li className="rounded-xl bg-muted/70 p-4">
                <span className="font-mono text-xs font-semibold text-foreground">01</span>
                <p className="mt-2">레이스 시작 버튼을 눌러 이름과 디비전을 입력합니다.</p>
              </li>
              <li className="rounded-xl bg-muted/70 p-4">
                <span className="font-mono text-xs font-semibold text-foreground">02</span>
                <p className="mt-2">운동 구간에 들어갈 때 In, 나올 때 Out을 순서대로 기록합니다.</p>
              </li>
              <li className="rounded-xl bg-muted/70 p-4">
                <span className="font-mono text-xs font-semibold text-foreground">03</span>
                <p className="mt-2">필요하면 일시정지/재개로 전체 타이머를 멈출 수 있습니다.</p>
              </li>
              <li className="rounded-xl bg-muted/70 p-4">
                <span className="font-mono text-xs font-semibold text-foreground">04</span>
                <p className="mt-2">완료 후 Split 보기로 HYROX 형식의 기록을 확인합니다.</p>
              </li>
            </ol>
            {accountMode === "guest" ? (
              <p className="mt-5 rounded-xl border bg-background p-4 text-sm text-muted-foreground">비회원은 보드에 1개 레이스까지 사용할 수 있어요. 회원가입하면 5개까지 보관하고 완료 기록 저장이 가능합니다.</p>
            ) : null}
          </div>
        </div>
      ) : (
        <div className={cn("grid items-start gap-4", layout === "single" ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3")}>
          {races.map((race) => (
            <RaceTimerCard accountMode={accountMode} key={race.id} race={race} />
          ))}
        </div>
      )}
    </div>
  );
}
