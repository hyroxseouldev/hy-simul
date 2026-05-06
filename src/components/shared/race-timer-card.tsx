"use client";

import { Check, Flag, Loader2, Pause, Play, Save, Square, Timer, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { deleteRaceAction, finishRaceAction, pauseRaceAction, recordLapAction, resumeRaceAction, saveFinishedRaceAction } from "@/action/race/race.actions";
import { AuthDialog } from "@/components/shared/auth-controls";
import { RaceSplitsDialog } from "@/components/shared/race-splits-dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { AccountMode } from "@/model/auth/auth-mode";
import { getLapStepLabel, getNextLapStep } from "@/model/race/hyrox-laps";
import type { LapEvent, RaceCard } from "@/model/race/race.types";

type RaceTimerCardProps = {
  accountMode: AccountMode;
  race: RaceCard;
};

function formatDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

function getElapsed(startedAt: string, finishedAt: string | null, pausedAt: string | null, pausedDurationMs: number, now = Date.now()) {
  const start = new Date(startedAt).getTime();
  const end = finishedAt ? new Date(finishedAt).getTime() : pausedAt ? new Date(pausedAt).getTime() : now;

  return end - start - pausedDurationMs;
}

function getSplit(startedAt: string, event: LapEvent, previousEvent?: LapEvent) {
  const from = previousEvent ? new Date(previousEvent.recordedAt).getTime() : new Date(startedAt).getTime();
  const to = new Date(event.recordedAt).getTime();

  return formatDuration(to - from);
}

export function RaceTimerCard({ accountMode, race }: RaceTimerCardProps) {
  const [now, setNow] = useState(() => Date.now());
  const [isRecording, setIsRecording] = useState(false);
  const [isPausing, setIsPausing] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const nextStep = getNextLapStep(race.lapEvents);
  const isFinished = race.status === "finished";
  const isPaused = race.status === "paused";
  const elapsed = getElapsed(race.startedAt, race.finishedAt, race.pausedAt, race.pausedDurationMs, now);
  const statusLabel = isFinished ? "Finished" : isPaused ? "Paused" : "Running";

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

  async function handlePauseToggle() {
    const formData = new FormData();
    formData.set("raceId", race.id);
    setIsPausing(true);

    try {
      const result = isPaused ? await resumeRaceAction({}, formData) : await pauseRaceAction({}, formData);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.success) {
        toast.success(result.success);
      }
    } finally {
      setIsPausing(false);
    }
  }

  async function handleFinishRace() {
    const formData = new FormData();
    formData.set("raceId", race.id);
    setIsFinishing(true);

    try {
      const result = await finishRaceAction({}, formData);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.success) {
        toast.success(result.success);
      }
    } finally {
      setIsFinishing(false);
    }
  }

  async function handleSaveRace() {
    const formData = new FormData();
    formData.set("raceId", race.id);
    setIsSaving(true);

    try {
      const result = await saveFinishedRaceAction({}, formData);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.success) {
        toast.success(result.success);
      }
    } finally {
      setIsSaving(false);
    }
  }

  useEffect(() => {
    if (race.finishedAt || race.pausedAt) {
      return;
    }

    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, [race.finishedAt, race.pausedAt, race.startedAt]);

  return (
    <Card className="shadow-sm">
      <Accordion type="single" collapsible>
        <AccordionItem className="border-none" value={race.id}>
          <div className="px-6">
            <AccordionTrigger className="min-w-0 items-center rounded-lg p-0 hover:no-underline">
              <div className="flex min-w-0 flex-1 items-center gap-3 pr-3 text-left">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <CardTitle className="min-w-0 truncate">{race.name}</CardTitle>
                  <Badge className="shrink-0" variant="outline">
                    {race.division}
                  </Badge>
                </div>
                <span className="shrink-0 font-mono text-lg font-semibold tabular-nums text-foreground">{formatDuration(elapsed)}</span>
                <Badge className="shrink-0" variant={isFinished || isPaused ? "secondary" : "default"}>
                  {statusLabel}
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
                <p className="mt-2 text-sm text-primary-foreground/70">{race.division} · Age {race.ageGroup}</p>
              </div>

              {!isFinished ? (
                <Button className="w-full" disabled={isPausing || isRecording} onClick={handlePauseToggle} type="button" variant="outline">
                  {isPausing ? <Loader2 className="animate-spin" /> : isPaused ? <Play /> : <Pause />}
                  {isPausing ? "처리 중" : isPaused ? "재개" : "일시정지"}
                </Button>
              ) : null}

              <Button className="w-full" disabled={isFinished || isPaused || !nextStep || isRecording} onClick={handleRecordLap} type="button">
                {isRecording ? <Loader2 className="animate-spin" /> : <Timer />}
                {isRecording ? "기록 중" : isPaused ? "정지 중" : (nextStep?.label ?? "Complete")}
              </Button>

              {!isFinished ? (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button className="w-full" disabled={isFinishing || isRecording || isPausing} type="button" variant="secondary">
                      {isFinishing ? <Loader2 className="animate-spin" /> : <Square />}
                      {isFinishing ? "종료 중" : "레이스 종료"}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>레이스를 종료할까요?</AlertDialogTitle>
                      <AlertDialogDescription>현재 기록된 랩까지만 저장되고, 부족한 Split은 -로 표시됩니다. 종료 후에는 랩 기록이나 재개를 할 수 없습니다.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>취소</AlertDialogCancel>
                      <AlertDialogAction disabled={isFinishing} onClick={handleFinishRace}>
                        {isFinishing ? <Loader2 className="animate-spin" /> : null}
                        종료
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              ) : null}

              {isFinished ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <RaceSplitsDialog race={race} />
                  {accountMode === "guest" ? (
                    <AuthDialog
                      defaultMode="signup"
                      description="회원가입하면 이 브라우저에서 완료한 레이스를 My Page에 저장할 수 있습니다. 현재 비회원 기록은 계정 전환 후에도 유지됩니다."
                      trigger={
                        <Button className="w-full" type="button" variant="default">
                          <Save />
                          회원가입하고 저장하기
                        </Button>
                      }
                    />
                  ) : (
                    <Button className="w-full" disabled={Boolean(race.savedAt) || isSaving} onClick={handleSaveRace} type="button" variant={race.savedAt ? "secondary" : "default"}>
                      {isSaving ? <Loader2 className="animate-spin" /> : race.savedAt ? <Check /> : <Save />}
                      {isSaving ? "저장 중" : race.savedAt ? "저장됨" : "저장하기"}
                    </Button>
                  )}
                </div>
              ) : null}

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
