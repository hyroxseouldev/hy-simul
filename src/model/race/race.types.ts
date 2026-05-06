export type RaceStatus = "running" | "paused" | "finished";
export type LapEventType = "in" | "out";

export type LapEvent = {
  id: string;
  raceId: string;
  station: string;
  eventType: LapEventType;
  eventOrder: number;
  recordedAt: string;
};

export type RaceCard = {
  id: string;
  userId: string;
  name: string;
  division: string;
  ageGroup: string;
  startedAt: string;
  finishedAt: string | null;
  pausedAt: string | null;
  pausedDurationMs: number;
  status: RaceStatus;
  savedAt: string | null;
  createdAt: string;
  lapEvents: LapEvent[];
};

export type CreateRaceInput = {
  name: string;
  division: string;
  ageGroup: string;
  runningLimit: number;
  userId: string;
};

export type PaginatedRaceCards = {
  races: RaceCard[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type RaceRepository = {
  getSavedFinishedById(raceId: string): Promise<RaceCard | null>;
  listByCurrentUser(): Promise<RaceCard[]>;
  listSavedFinishedByCurrentUser(params: { page: number; pageSize: number }): Promise<PaginatedRaceCards>;
  create(input: CreateRaceInput): Promise<void>;
  delete(raceId: string): Promise<void>;
  finish(raceId: string): Promise<void>;
  pause(raceId: string): Promise<void>;
  recordNextLap(raceId: string): Promise<void>;
  resume(raceId: string): Promise<void>;
  saveFinished(raceId: string): Promise<void>;
};
