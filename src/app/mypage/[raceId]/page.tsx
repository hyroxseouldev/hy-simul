import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { createClient } from "@/lib/supabase/server";
import { getAccountMode } from "@/model/auth/auth-mode";
import { buildHyroxSplitRows } from "@/model/race/hyrox-splits";
import type { RaceCard } from "@/model/race/race.types";
import { createSupabaseRaceRepository } from "@/model/race/supabase-race.repository";

type RaceDetailPageProps = {
  params: Promise<{
    raceId: string;
  }>;
};

function formatDuration(startedAt: string, finishedAt: string | null, pausedDurationMs: number) {
  if (!finishedAt) {
    return "-";
  }

  const totalSeconds = Math.max(0, Math.floor((new Date(finishedAt).getTime() - new Date(startedAt).getTime() - pausedDurationMs) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString() : "-";
}

function RaceSummary({ race }: { race: RaceCard }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>{race.name}</CardTitle>
            <CardDescription>{race.division} · Age {race.ageGroup}</CardDescription>
          </div>
          <Badge variant="secondary">Saved</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 rounded-xl bg-muted p-4 sm:grid-cols-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Total</p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums">{formatDuration(race.startedAt, race.finishedAt, race.pausedDurationMs)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Finished</p>
            <p className="mt-1 text-sm">{formatDate(race.finishedAt)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Saved</p>
            <p className="mt-1 text-sm">{formatDate(race.savedAt)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Laps</p>
            <p className="mt-1 text-sm font-medium">{race.lapEvents.length}/16</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SplitTable({ race }: { race: RaceCard }) {
  const rows = buildHyroxSplitRows(race);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Split Detail</CardTitle>
        <CardDescription>HYROX split 형식의 저장 기록입니다.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Split</TableHead>
              <TableHead className="text-right">Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow className={row.kind === "summary" ? "bg-muted/50 font-medium" : undefined} key={row.split}>
                <TableCell className="whitespace-normal break-words">{row.split}</TableCell>
                <TableCell className="text-right font-mono tabular-nums">{row.time}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default async function RaceDetailPage({ params }: RaceDetailPageProps) {
  await connection();
  const { raceId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const mode = getAccountMode(user);

  if (mode !== "member") {
    return (
      <main className="flex-1 bg-background px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle>회원 전용 기록입니다.</CardTitle>
              <CardDescription>저장된 Split 상세 기록은 회원만 확인할 수 있습니다.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/">홈으로 이동</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  const race = await createSupabaseRaceRepository(supabase).getSavedFinishedById(raceId);

  if (!race) {
    notFound();
  }

  return (
    <main className="flex-1 bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Race Detail</h1>
            <p className="mt-2 text-sm text-muted-foreground">저장된 완료 레이스와 Split 정보를 확인합니다.</p>
          </div>
          <Button asChild variant="outline">
            <Link href="/mypage">목록으로</Link>
          </Button>
        </div>
        <RaceSummary race={race} />
        <SplitTable race={race} />
      </div>
    </main>
  );
}
