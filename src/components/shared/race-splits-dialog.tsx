"use client";

import { BarChart3 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{race.name} Split</DialogTitle>
          <DialogDescription>{race.division} 완료 기록을 HYROX split 형식으로 확인합니다.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[520px] rounded-lg border">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-popover">
              <TableRow>
                <TableHead>Split</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow className={cn(row.kind === "summary" && "bg-muted/50 font-medium")} key={row.split}>
                  <TableCell>{row.split}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums">{row.time}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
