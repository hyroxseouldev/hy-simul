"use client";

import { Loader2, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useState } from "react";
import { toast } from "sonner";

import { signInAction, signOutAction, signUpAction } from "@/action/auth/auth.actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AccountMode } from "@/model/auth/auth-mode";

type AuthControlsProps = {
  email: string | null;
  mode: AccountMode;
};

type AuthFormMode = "signin" | "signup";

type AuthDialogProps = {
  defaultMode: AuthFormMode;
  description?: string;
  trigger?: ReactNode;
};

export function AuthDialog({ defaultMode, description, trigger }: AuthDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const isSignUp = defaultMode === "signup";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setPending(true);

    try {
      const result = isSignUp ? await signUpAction({}, formData) : await signInAction({}, formData);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.success) {
        if (result.needsEmailConfirmation) {
          toast.success(result.success, {
            description: "가입한 이메일로 보낸 인증 링크를 누른 뒤 로그인해주세요.",
            duration: 8000,
          });
        } else {
          toast.success(result.success);
        }
        setOpen(false);
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="sm" type="button" variant={isSignUp ? "default" : "outline"}>
            {isSignUp ? "회원가입" : "로그인"}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isSignUp ? "회원가입" : "로그인"}</DialogTitle>
          <DialogDescription>{description ?? (isSignUp ? "회원은 5개 레이스와 완료 기록 저장을 사용할 수 있습니다." : "이메일과 비밀번호로 로그인합니다.")}</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor={`${defaultMode}-email`}>
              이메일
            </label>
            <Input id={`${defaultMode}-email`} name="email" placeholder="you@example.com" type="email" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor={`${defaultMode}-password`}>
              비밀번호
            </label>
            <Input id={`${defaultMode}-password`} name="password" placeholder="6자 이상" type="password" />
          </div>
          {isSignUp ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="signup-full-name">
                    이름
                  </label>
                  <Input id="signup-full-name" name="fullName" placeholder="홍길동" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="signup-phone">
                    휴대폰번호
                  </label>
                  <Input id="signup-phone" inputMode="tel" name="phone" placeholder="01012345678" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="signup-gender">
                    성별
                  </label>
                  <Select name="gender">
                    <SelectTrigger id="signup-gender" className="w-full">
                      <SelectValue placeholder="성별 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">남성</SelectItem>
                      <SelectItem value="female">여성</SelectItem>
                      <SelectItem value="prefer_not_to_say">선택 안 함</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="signup-birth-date">
                    생년월일
                  </label>
                  <Input id="signup-birth-date" name="birthDate" type="date" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="signup-training-center">
                  현재 운동하는 센터
                </label>
                <Input id="signup-training-center" name="trainingCenter" placeholder="센터명 또는 지역" />
              </div>
              <div className="space-y-3 rounded-xl border p-4">
                <label className="flex items-start gap-3 text-sm">
                  <Checkbox name="privacyRequiredAgreed" />
                  <span>
                    <span className="font-medium">개인정보처리방침 동의</span>
                    <span className="text-destructive"> (필수)</span>
                  </span>
                </label>
                <label className="flex items-start gap-3 text-sm">
                  <Checkbox name="marketingOptionalAgreed" />
                  <span>
                    <span className="font-medium">마케팅 수신 동의</span>
                    <span className="text-muted-foreground"> (선택)</span>
                  </span>
                </label>
              </div>
            </>
          ) : null}
          <Button className="w-full" disabled={pending} type="submit">
            {pending ? <Loader2 className="animate-spin" /> : null}
            {pending ? "처리 중" : isSignUp ? "회원가입" : "로그인"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AuthControls({ email, mode }: AuthControlsProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setPending(true);

    try {
      const result = await signOutAction();

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.success) {
        toast.success(result.success);
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  if (mode === "member") {
    return (
      <div className="flex items-center gap-2">
        <span className="hidden max-w-44 truncate text-sm text-muted-foreground lg:inline">{email}</span>
        <Button asChild size="sm" type="button" variant="outline">
          <Link href="/mypage">
            <UserRound />
            마이페이지
          </Link>
        </Button>
        <Button disabled={pending} onClick={handleSignOut} size="sm" type="button" variant="outline">
          {pending ? <Loader2 className="animate-spin" /> : <LogOut />}
          로그아웃
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <AuthDialog defaultMode="signin" />
      <AuthDialog defaultMode="signup" />
    </div>
  );
}
