import { ThemeToggle } from "@/components/shared/theme-toggle";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/70 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">S</div>
          <div>
            <p className="text-lg font-semibold tracking-tight">Split.IO</p>
            <p className="text-xs text-muted-foreground">HYROX split timer</p>
          </div>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
