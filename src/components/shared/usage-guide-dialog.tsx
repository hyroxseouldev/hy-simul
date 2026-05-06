"use client";

import { CircleHelp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const GUIDE_STEPS = [
  "레이스 시작 버튼으로 레이스를 추가합니다.",
  "선수 이름과 디비전을 입력합니다.",
  "스테이션 In/Out을 순서대로 기록합니다.",
];

export function UsageGuideDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="gap-2" size="sm" type="button" variant="outline">
          <CircleHelp />
          <span>사용법</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>사용법</DialogTitle>
          <DialogDescription>Split.IO로 HYROX 스플릿을 기록하는 기본 흐름입니다.</DialogDescription>
        </DialogHeader>
        <ol className="grid gap-3">
          {GUIDE_STEPS.map((step, index) => (
            <li className="rounded-2xl bg-muted p-4" key={step}>
              <span className="font-mono text-sm text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
              <p className="mt-2 font-medium">{step}</p>
            </li>
          ))}
        </ol>
      </DialogContent>
    </Dialog>
  );
}
