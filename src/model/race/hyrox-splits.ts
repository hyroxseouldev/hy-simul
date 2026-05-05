import type { LapEvent, RaceCard } from "./race.types";

export type HyroxSplitRow = {
  split: string;
  time: string;
  place: string;
  kind: "run" | "workout" | "summary";
};

const WORKOUT_SPLITS = [
  { station: "Ski", split: "1000m SkiErg" },
  { station: "Sled Push", split: "50m Sled Push" },
  { station: "Sled Pull", split: "50m Sled Pull" },
  { station: "Burpee Broad Jump", split: "80m Burpee Broad Jump" },
  { station: "Rowing", split: "1000m Row" },
  { station: "Farmers Carry", split: "200m Farmers Carry" },
  { station: "Lunges", split: "100m Sandbag Lunges" },
  { station: "Wall Balls", split: "Wall Balls" },
] as const;

function formatDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
  }

  return [minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

function getEventTime(eventsByKey: Map<string, LapEvent>, station: string, eventType: "in" | "out") {
  const event = eventsByKey.get(`${station}:${eventType}`);

  return event ? new Date(event.recordedAt).getTime() : null;
}

function pushTimedRow(rows: HyroxSplitRow[], split: string, from: number | null, to: number | null, kind: HyroxSplitRow["kind"]) {
  rows.push({
    split,
    time: from !== null && to !== null ? formatDuration(to - from) : "-",
    place: "-",
    kind,
  });
}

export function buildHyroxSplitRows(race: RaceCard): HyroxSplitRow[] {
  const eventsByKey = new Map(race.lapEvents.map((event) => [`${event.station}:${event.eventType}`, event]));
  const rows: HyroxSplitRow[] = [];
  const runDurations: number[] = [];
  let previousRunStart = new Date(race.startedAt).getTime();

  WORKOUT_SPLITS.forEach((workout, index) => {
    const inTime = getEventTime(eventsByKey, workout.station, "in");
    const outTime = getEventTime(eventsByKey, workout.station, "out");

    if (inTime !== null) {
      runDurations.push(inTime - previousRunStart);
    }

    pushTimedRow(rows, `Running ${index + 1}`, previousRunStart, inTime, "run");
    pushTimedRow(rows, workout.split, inTime, outTime, "workout");

    if (outTime !== null) {
      previousRunStart = outTime;
    }
  });

  const runTotal = runDurations.reduce((total, duration) => total + duration, 0);
  const bestRunLap = runDurations.length > 0 ? Math.min(...runDurations) : null;

  rows.push({ split: "Roxzone Time", time: "-", place: "-", kind: "summary" });
  rows.push({ split: "Run Total", time: runDurations.length > 0 ? formatDuration(runTotal) : "-", place: "-", kind: "summary" });
  rows.push({ split: "Best Run Lap", time: bestRunLap !== null ? formatDuration(bestRunLap) : "-", place: "-", kind: "summary" });

  return rows;
}
