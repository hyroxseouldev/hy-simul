"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";

type AuthBootstrapProps = {
  hasSession: boolean;
};

export function AuthBootstrap({ hasSession }: AuthBootstrapProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hasSession) {
      return;
    }

    let cancelled = false;

    async function signIn() {
      const supabase = createClient();
      const { data } = await supabase.auth.getSession();

      if (data.session) {
        router.refresh();
        return;
      }

      const { error: signInError } = await supabase.auth.signInAnonymously();

      if (cancelled) {
        return;
      }

      if (signInError) {
        setError(signInError.message);
        return;
      }

      router.refresh();
    }

    void signIn();

    return () => {
      cancelled = true;
    };
  }, [hasSession, router]);

  if (hasSession && !error) {
    return null;
  }

  return (
    <div className="rounded-lg border border-dashed bg-card px-4 py-3 text-sm text-muted-foreground">
      {error ? `익명 세션 생성 실패: ${error}` : "비회원 세션을 준비하고 있습니다..."}
    </div>
  );
}
