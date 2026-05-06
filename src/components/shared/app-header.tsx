import Link from "next/link";

import { AuthControls } from "@/components/shared/auth-controls";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { UsageGuideDialog } from "@/components/shared/usage-guide-dialog";
import type { AccountMode } from "@/model/auth/auth-mode";

type AppHeaderProps = {
  email: string | null;
  mode: AccountMode;
};

export function AppHeader({ email, mode }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-background px-4 sm:px-6 lg:px-8">
      <div className="mx-auto grid h-20 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div />
        <Link className="flex items-center justify-center gap-4 rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" href="/">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-primary-foreground shadow-sm">S</div>
          <div>
            <p className="text-2xl font-semibold tracking-tight">Split.IO</p>
            <p className="text-sm text-muted-foreground">HYROX split timer</p>
          </div>
        </Link>
        <div className="flex shrink-0 items-center justify-end gap-2">
          <AuthControls email={email} mode={mode} />
          <UsageGuideDialog />
          <ThemeToggle variant="sm" />
        </div>
      </div>
    </header>
  );
}
