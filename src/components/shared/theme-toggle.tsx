"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { setTheme } = useTheme();

  function handleToggleTheme() {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "light" : "dark");
  }

  return (
    <Button
      aria-label="다크모드 전환"
      className="gap-2"
      onClick={handleToggleTheme}
      size="sm"
      type="button"
      variant="outline"
    >
      <Moon className="dark:hidden" />
      <Sun className="hidden dark:block" />
      <span className="hidden dark:sm:inline">Light</span>
      <span className="hidden sm:inline dark:hidden">Dark</span>
    </Button>
  );
}
