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
