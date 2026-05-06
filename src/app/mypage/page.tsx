import { connection } from "next/server";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { getAccountMode } from "@/model/auth/auth-mode";
import type { RaceCard } from "@/model/race/race.types";
import { createSupabaseRaceRepository } from "@/model/race/supabase-race.repository";

const PAGE_SIZE = 20;

type MyPageProps = {
  searchParams: Promise<{
    page?: string | string[];
  }>;
};

function parsePage(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = Number(raw ?? 1);

  return Number.isInteger(page) && page > 0 ? page : 1;
}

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

function formatShortDate(value: string | null) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  const year = String(date.getFullYear()).slice(-2);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year},${day},${month}`;
}

function getPageHref(page: number) {
  return `/mypage?page=${page}`;
}

function getRaceDetailHref(raceId: string) {
  return `/mypage/${raceId}`;
}

function RaceHistoryTable({ races }: { races: RaceCard[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Athlete</TableHead>
          <TableHead>Division</TableHead>
          <TableHead>Age</TableHead>
          <TableHead className="text-right">Total</TableHead>
          <TableHead>생성일</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {races.map((race) => (
          <TableRow className="cursor-pointer" key={race.id}>
            <TableCell className="p-0 font-medium">
              <Link className="block p-2" href={getRaceDetailHref(race.id)}>{race.name}</Link>
            </TableCell>
            <TableCell className="p-0">
              <Link className="block p-2" href={getRaceDetailHref(race.id)}>{race.division}</Link>
            </TableCell>
            <TableCell className="p-0">
              <Link className="block p-2" href={getRaceDetailHref(race.id)}>{race.ageGroup}</Link>
            </TableCell>
            <TableCell className="p-0 text-right font-mono tabular-nums">
              <Link className="block p-2" href={getRaceDetailHref(race.id)}>{formatDuration(race.startedAt, race.finishedAt, race.pausedDurationMs)}</Link>
            </TableCell>
            <TableCell className="p-0 font-mono tabular-nums">
              <Link className="block p-2" href={getRaceDetailHref(race.id)}>{formatShortDate(race.savedAt)}</Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function RaceHistoryPagination({ page, total, totalPages }: { page: number; total: number; totalPages: number }) {
  const previousPage = Math.max(1, page - 1);
  const nextPage = Math.min(totalPages, page + 1);

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
      <p className="text-sm text-muted-foreground">총 {total}개 기록</p>
      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious className={cn(page <= 1 && "pointer-events-none opacity-50")} href={getPageHref(previousPage)} text="이전" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href={getPageHref(page)} isActive size="default">
              {page} / {totalPages}
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext className={cn(page >= totalPages && "pointer-events-none opacity-50")} href={getPageHref(nextPage)} text="다음" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}

export default async function MyPage({ searchParams }: MyPageProps) {
  await connection();
  const page = parsePage((await searchParams).page);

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
              <CardTitle>회원 전용 기록 보관함</CardTitle>
              <CardDescription>비회원은 현재 보드에서만 최소 기능을 사용할 수 있습니다. 회원가입하면 완료된 레이스 기록과 Split을 다시 확인할 수 있습니다.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/">홈에서 회원가입하기</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  const { races, total, totalPages } = await createSupabaseRaceRepository(supabase).listSavedFinishedByCurrentUser({ page, pageSize: PAGE_SIZE });

  return (
    <main className="flex-1 bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">My Page</h1>
          <p className="mt-2 text-sm text-muted-foreground">저장하기를 누른 완료 레이스 기록입니다.</p>
        </div>
        {races.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>완료된 레이스가 없습니다.</CardTitle>
              <CardDescription>레이스를 완료한 뒤 저장하기를 누르면 이곳에서 기록을 다시 확인할 수 있습니다.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline">
                <Link href="/">레이스 시작하기</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <RaceHistoryTable races={races} />
            <RaceHistoryPagination page={page} total={total} totalPages={totalPages} />
          </div>
        )}
      </div>
    </main>
  );
}
