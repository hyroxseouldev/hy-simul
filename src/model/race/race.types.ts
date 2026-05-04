export type RaceStatus = "running" | "finished";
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
  startedAt: string;
  finishedAt: string | null;
  status: RaceStatus;
  createdAt: string;
  lapEvents: LapEvent[];
};

export type CreateRaceInput = {
  name: string;
  division: string;
  userId: string;
};

export type RaceRepository = {
  listByCurrentUser(): Promise<RaceCard[]>;
  create(input: CreateRaceInput): Promise<void>;
  delete(raceId: string): Promise<void>;
  recordNextLap(raceId: string): Promise<void>;
};
