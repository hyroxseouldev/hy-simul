import type { User } from "@supabase/supabase-js";

export type AccountMode = "guest" | "member";

export const RACE_LIMIT_BY_MODE: Record<AccountMode, number> = {
  guest: 1,
  member: 5,
};

export function getAccountMode(user: User | null): AccountMode {
  if (!user) {
    return "guest";
  }

  return user.is_anonymous ? "guest" : "member";
}

export function getRaceLimit(mode: AccountMode) {
  return RACE_LIMIT_BY_MODE[mode];
}
