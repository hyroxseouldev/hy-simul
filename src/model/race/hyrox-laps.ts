import type { LapEvent, LapEventType } from "./race.types";

export type HyroxLapStep = {
  station: string;
  eventType: LapEventType;
  eventOrder: number;
  label: string;
};

export const HYROX_DIVISIONS = [
  "HYROX Women",
  "HYROX Men",
  "HYROX Women Pro",
  "HYROX Men Pro",
  "HYROX Doubles Women",
  "HYROX Doubles Men",
  "HYROX Doubles Mixed",
  "Women's Relay",
  "Men's Relay",
  "Mixed Relay",
] as const;

export type HyroxDivision = (typeof HYROX_DIVISIONS)[number];

export const HYROX_AGE_GROUPS = ["16-24", "25-29", "30-34", "35-39", "40-44", "45-49", "50-54", "55-59", "60-64"] as const;

export type HyroxAgeGroup = (typeof HYROX_AGE_GROUPS)[number];

const STATIONS = [
  "Ski",
  "Sled Push",
  "Sled Pull",
  "Burpee Broad Jump",
  "Rowing",
  "Farmers Carry",
  "Lunges",
  "Wall Balls",
] as const;

export const HYROX_LAP_STEPS: HyroxLapStep[] = STATIONS.flatMap((station, index) => [
  {
    station,
    eventType: "in" as const,
    eventOrder: index * 2 + 1,
    label: `${station} In`,
  },
  {
    station,
    eventType: "out" as const,
    eventOrder: index * 2 + 2,
    label: `${station} Out`,
  },
]);

export function getNextLapStep(lapEvents: Pick<LapEvent, "eventOrder">[]) {
  const completedOrders = new Set(lapEvents.map((event) => event.eventOrder));

  return HYROX_LAP_STEPS.find((step) => !completedOrders.has(step.eventOrder)) ?? null;
}

export function getLapStepLabel(event: Pick<LapEvent, "eventOrder" | "station" | "eventType">) {
  const step = HYROX_LAP_STEPS.find((item) => item.eventOrder === event.eventOrder);

  return step?.label ?? `${event.station} ${event.eventType === "in" ? "In" : "Out"}`;
}

export function isFinalLapStep(step: HyroxLapStep) {
  return step.eventOrder === HYROX_LAP_STEPS.length;
}
