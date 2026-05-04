"use client";

import { Loader2, Play } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { toast } from "sonner";

import { createRaceAction } from "@/action/race/race.actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { HYROX_DIVISIONS } from "@/model/race/hyrox-laps";

type CreateRaceFormProps = {
  disabled: boolean;
  runningCount: number;
};

function SubmitButton({ disabled, pending }: { disabled: boolean; pending: boolean }) {
  return (
    <Button className="w-full" disabled={disabled || pending} type="submit">
      {pending ? <Loader2 className="animate-spin" /> : null}
      {pending ? "생성 중" : "생성"}
    </Button>
  );
}

export function CreateRaceForm({ disabled, runningCount }: CreateRaceFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setPending(true);

    try {
      const result = await createRaceAction({}, formData);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.success) {
        toast.success(result.success);
        formRef.current?.reset();
        setOpen(false);
      }
    } finally {
      setPending(false);
    }
  }

  const isLimitReached = runningCount >= 10;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button disabled={disabled || isLimitReached} size="lg">
          <Play />
          레이스 시작
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>새 레이스 시작</DialogTitle>
          <DialogDescription>이름과 디비전을 입력하면 즉시 타이머가 시작됩니다.</DialogDescription>
        </DialogHeader>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="race-name">
              이름
            </label>
            <Input id="race-name" disabled={disabled || isLimitReached} name="name" placeholder="Athlete name" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="race-division">
              디비전
            </label>
            <Select disabled={disabled || isLimitReached} name="division">
              <SelectTrigger id="race-division" className="w-full">
                <SelectValue placeholder="디비전 선택" />
              </SelectTrigger>
              <SelectContent>
                {HYROX_DIVISIONS.map((division) => (
                  <SelectItem key={division} value={division}>
                    {division}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {isLimitReached ? <p className="text-sm text-destructive">실행 중인 카드는 최대 10개입니다.</p> : null}
          <SubmitButton disabled={disabled || isLimitReached} pending={pending} />
        </form>
      </DialogContent>
    </Dialog>
  );
}
