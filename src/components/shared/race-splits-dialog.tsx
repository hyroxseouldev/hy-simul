"use client";

import { BarChart3 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { buildHyroxSplitRows } from "@/model/race/hyrox-splits";
import type { RaceCard } from "@/model/race/race.types";

type RaceSplitsDialogProps = {
  race: RaceCard;
};

export function RaceSplitsDialog({ race }: RaceSplitsDialogProps) {
  const rows = buildHyroxSplitRows(race);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full" type="button" variant="outline">
          <BarChart3 />
          Split 보기
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[calc(100vw-1rem)] p-4 sm:max-w-2xl sm:p-6">
        <DialogHeader>
          <DialogTitle>{race.name} Split</DialogTitle>
          <DialogDescription>{race.division} · Age {race.ageGroup} 완료 기록을 HYROX split 형식으로 확인합니다.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[520px] rounded-lg border">
          <div className="min-w-0 divide-y pr-4 text-sm">
            <div className="sticky top-0 z-10 grid grid-cols-[minmax(0,1fr)_max-content] gap-4 bg-popover py-2 pr-3 pl-3 font-medium text-foreground">
              <span>Split</span>
              <span className="text-right">Time</span>
            </div>
            {rows.map((row) => (
              <div className={cn("grid grid-cols-[minmax(0,1fr)_max-content] gap-4 py-2 pr-3 pl-3", row.kind === "summary" && "bg-muted/50 font-medium")} key={row.split}>
                <span className="min-w-0 break-words leading-6">{row.split}</span>
                <span className="text-right font-mono leading-6 tabular-nums whitespace-nowrap">{row.time}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
