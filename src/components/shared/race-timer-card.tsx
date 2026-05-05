"use client";

import { Flag, Loader2, Timer, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { deleteRaceAction, recordLapAction } from "@/action/race/race.actions";
import { RaceSplitsDialog } from "@/components/shared/race-splits-dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getLapStepLabel, getNextLapStep } from "@/model/race/hyrox-laps";
import type { LapEvent, RaceCard } from "@/model/race/race.types";

type RaceTimerCardProps = {
  race: RaceCard;
};

function formatDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

function getElapsed(startedAt: string, finishedAt: string | null, now = Date.now()) {
  const start = new Date(startedAt).getTime();
  const end = finishedAt ? new Date(finishedAt).getTime() : now;

  return end - start;
}

function getSplit(startedAt: string, event: LapEvent, previousEvent?: LapEvent) {
  const from = previousEvent ? new Date(previousEvent.recordedAt).getTime() : new Date(startedAt).getTime();
  const to = new Date(event.recordedAt).getTime();

  return formatDuration(to - from);
}

export function RaceTimerCard({ race }: RaceTimerCardProps) {
  const [now, setNow] = useState(() => Date.now());
  const [isRecording, setIsRecording] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const nextStep = getNextLapStep(race.lapEvents);
  const isFinished = race.status === "finished";
  const elapsed = getElapsed(race.startedAt, race.finishedAt, now);

  async function handleRecordLap() {
    const formData = new FormData();
    formData.set("raceId", race.id);
    setIsRecording(true);

    try {
      const result = await recordLapAction({}, formData);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.success) {
        toast.success(result.success);
      }
    } finally {
      setIsRecording(false);
    }
  }

  async function handleDeleteRace() {
    const formData = new FormData();
    formData.set("raceId", race.id);
    setIsDeleting(true);

    try {
      const result = await deleteRaceAction({}, formData);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.success) {
        toast.success(result.success);
      }
    } finally {
      setIsDeleting(false);
    }
  }

  useEffect(() => {
    if (race.finishedAt) {
      return;
    }

    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, [race.finishedAt, race.startedAt]);

  return (
    <Card className="shadow-sm">
      <Accordion type="single" collapsible>
        <AccordionItem className="border-none" value={race.id}>
          <div className="px-6 pt-6">
            <AccordionTrigger className="min-w-0 items-center rounded-lg p-0 hover:no-underline">
              <div className="flex min-w-0 flex-1 items-center gap-3 pr-3 text-left">
                <CardTitle className="min-w-0 flex-1 truncate">{race.name}</CardTitle>
                <span className="hidden min-w-0 max-w-28 truncate text-sm text-muted-foreground sm:inline">{race.division}</span>
                <span className="shrink-0 font-mono text-lg font-semibold tabular-nums text-foreground">{formatDuration(elapsed)}</span>
                <span className="shrink-0 text-xs uppercase tracking-[0.18em] text-muted-foreground">{race.lapEvents.length}/16</span>
                <Badge className="shrink-0" variant={isFinished ? "secondary" : "default"}>
                  {isFinished ? "Finished" : "Running"}
                </Badge>
              </div>
            </AccordionTrigger>
          </div>

          <AccordionContent className="pt-0 pb-0">
            <CardContent className="space-y-5 pt-5">
              <div className="rounded-xl bg-primary p-5 text-primary-foreground">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-primary-foreground/60">
                  <Flag className="size-3" />
                  Total Time
                </div>
                <div className="mt-2 font-mono text-4xl font-semibold tabular-nums">{formatDuration(elapsed)}</div>
              </div>

              <Button className="w-full" disabled={isFinished || !nextStep || isRecording} onClick={handleRecordLap} type="button">
                {isRecording ? <Loader2 className="animate-spin" /> : <Timer />}
                {isRecording ? "기록 중" : (nextStep?.label ?? "Complete")}
              </Button>

              {isFinished ? <RaceSplitsDialog race={race} /> : null}

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  <span>Lap Timeline</span>
                  <span>{race.lapEvents.length}/16</span>
                </div>
                <ScrollArea className="h-56 rounded-lg border">
                  <div className="space-y-2 p-2">
                    {race.lapEvents.length === 0 ? (
                      <div className="rounded-lg border border-dashed px-3 py-4 text-center text-sm text-muted-foreground">첫 랩을 기다리는 중입니다.</div>
                    ) : (
                      race.lapEvents.map((event, index) => (
                        <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2 text-sm" key={event.id}>
                          <span>{getLapStepLabel(event)}</span>
                          <span className="font-mono text-xs tabular-nums text-muted-foreground">
                            +{getSplit(race.startedAt, event, race.lapEvents[index - 1])}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>

              <Button className="w-full" disabled={isDeleting} onClick={handleDeleteRace} type="button" variant="destructive">
                {isDeleting ? <Loader2 className="animate-spin" /> : <Trash2 />}
                {isDeleting ? "삭제 중" : "레이스 삭제"}
              </Button>
            </CardContent>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
