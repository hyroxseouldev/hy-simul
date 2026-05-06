import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { getNextLapStep, isFinalLapStep } from "./hyrox-laps";
import type { CreateRaceInput, LapEvent, RaceCard, RaceRepository, RaceStatus } from "./race.types";

type RaceCardRow = {
  id: string;
  user_id: string;
  name: string;
  division: string;
  age_group: string;
  started_at: string;
  finished_at: string | null;
  paused_at: string | null;
  paused_duration_ms: number;
  status: RaceStatus;
  saved_at: string | null;
  created_at: string;
};

const RACE_CARD_SELECT = "id,user_id,name,division,age_group,started_at,finished_at,paused_at,paused_duration_ms,status,saved_at,created_at";

type SavedRaceRow = {
  id: string;
  user_id: string;
  source_race_id: string | null;
  name: string;
  division: string;
  age_group: string;
  started_at: string;
  finished_at: string;
  paused_duration_ms: number;
  lap_events: LapEvent[];
  saved_at: string;
  created_at: string;
};

const SAVED_RACE_SELECT = "id,user_id,source_race_id,name,division,age_group,started_at,finished_at,paused_duration_ms,lap_events,saved_at,created_at";

type LapEventRow = {
  id: string;
  race_id: string;
  station: string;
  event_type: "in" | "out";
  event_order: number;
  recorded_at: string;
};

function toLapEvent(row: LapEventRow): LapEvent {
  return {
    id: row.id,
    raceId: row.race_id,
    station: row.station,
    eventType: row.event_type,
    eventOrder: row.event_order,
    recordedAt: row.recorded_at,
  };
}

function toRaceCard(row: RaceCardRow, lapEvents: LapEvent[]): RaceCard {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    division: row.division,
    ageGroup: row.age_group,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    pausedAt: row.paused_at,
    pausedDurationMs: row.paused_duration_ms,
    status: row.status,
    savedAt: row.saved_at,
    createdAt: row.created_at,
    lapEvents,
  };
}

function toSavedRaceCard(row: SavedRaceRow): RaceCard {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    division: row.division,
    ageGroup: row.age_group,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    pausedAt: null,
    pausedDurationMs: row.paused_duration_ms,
    status: "finished",
    savedAt: row.saved_at,
    createdAt: row.created_at,
    lapEvents: row.lap_events,
  };
}

export function createSupabaseRaceRepository(supabase: SupabaseClient): RaceRepository {
  return {
    async getSavedFinishedById(raceId: string) {
      const { data: race, error: raceError } = await supabase
        .from("saved_races")
        .select(SAVED_RACE_SELECT)
        .eq("id", raceId)
        .maybeSingle();

      if (raceError) {
        throw new Error(raceError.message);
      }

      if (!race) {
        return null;
      }

      return toSavedRaceCard(race as SavedRaceRow);
    },

    async listByCurrentUser() {
      const { data: races, error: racesError } = await supabase
        .from("race_cards")
        .select(RACE_CARD_SELECT)
        .order("created_at", { ascending: true });

      if (racesError) {
        throw new Error(racesError.message);
      }

      const raceRows = (races ?? []) as RaceCardRow[];
      const raceIds = raceRows.map((race) => race.id);

      if (raceIds.length === 0) {
        return [];
      }

      const { data: lapRows, error: lapsError } = await supabase
        .from("lap_events")
        .select("id,race_id,station,event_type,event_order,recorded_at")
        .in("race_id", raceIds)
        .order("event_order", { ascending: true });

      if (lapsError) {
        throw new Error(lapsError.message);
      }

      const eventsByRace = new Map<string, LapEvent[]>();
      ((lapRows ?? []) as LapEventRow[]).forEach((row) => {
        const events = eventsByRace.get(row.race_id) ?? [];
        events.push(toLapEvent(row));
        eventsByRace.set(row.race_id, events);
      });

      return raceRows.map((race) => toRaceCard(race, eventsByRace.get(race.id) ?? []));
    },

    async listSavedFinishedByCurrentUser({ page, pageSize }) {
      const safePage = Math.max(1, page);
      const safePageSize = Math.max(1, pageSize);
      const from = (safePage - 1) * safePageSize;
      const to = from + safePageSize - 1;
      const { count, data: races, error: racesError } = await supabase
        .from("saved_races")
        .select(SAVED_RACE_SELECT, { count: "exact" })
        .order("saved_at", { ascending: false })
        .range(from, to);

      if (racesError) {
        throw new Error(racesError.message);
      }

      const raceRows = (races ?? []) as SavedRaceRow[];
      const total = count ?? 0;
      const totalPages = Math.max(1, Math.ceil(total / safePageSize));

      if (raceRows.length === 0) {
        return { page: safePage, pageSize: safePageSize, races: [], total, totalPages };
      }

      return {
        page: safePage,
        pageSize: safePageSize,
        races: raceRows.map(toSavedRaceCard),
        total,
        totalPages,
      };
    },

    async create(input: CreateRaceInput) {
      const { count, error: countError } = await supabase
        .from("race_cards")
        .select("id", { count: "exact", head: true });

      if (countError) {
        throw new Error(countError.message);
      }

      if ((count ?? 0) >= input.runningLimit) {
        throw new Error(`보드에 둘 수 있는 레이스는 최대 ${input.runningLimit}개입니다.`);
      }

      const { error } = await supabase.from("race_cards").insert({
        user_id: input.userId,
        name: input.name,
        division: input.division,
        age_group: input.ageGroup,
      });

      if (error) {
        throw new Error(error.message);
      }
    },

    async delete(raceId: string) {
      const { error } = await supabase.from("race_cards").delete().eq("id", raceId);

      if (error) {
        throw new Error(error.message);
      }
    },

    async finish(raceId: string) {
      const { data: race, error: raceError } = await supabase
        .from("race_cards")
        .select("id,status,paused_at,paused_duration_ms")
        .eq("id", raceId)
        .maybeSingle();

      if (raceError) {
        throw new Error(raceError.message);
      }

      if (!race) {
        throw new Error("레이스를 찾을 수 없습니다.");
      }

      if (race.status === "finished") {
        throw new Error("이미 종료된 레이스입니다.");
      }

      const now = new Date();
      const pausedMs = race.status === "paused" && race.paused_at ? now.getTime() - new Date(race.paused_at).getTime() : 0;
      const nextPausedDurationMs = (race.paused_duration_ms ?? 0) + Math.max(0, pausedMs);
      const { error } = await supabase
        .from("race_cards")
        .update({
          finished_at: now.toISOString(),
          paused_at: null,
          paused_duration_ms: nextPausedDurationMs,
          status: "finished",
        })
        .eq("id", raceId);

      if (error) {
        throw new Error(error.message);
      }
    },

    async pause(raceId: string) {
      const { data: race, error: raceError } = await supabase
        .from("race_cards")
        .select("id,status")
        .eq("id", raceId)
        .maybeSingle();

      if (raceError) {
        throw new Error(raceError.message);
      }

      if (!race) {
        throw new Error("레이스를 찾을 수 없습니다.");
      }

      if (race.status !== "running") {
        throw new Error("진행 중인 레이스만 정지할 수 있습니다.");
      }

      const { error } = await supabase
        .from("race_cards")
        .update({ paused_at: new Date().toISOString(), status: "paused" })
        .eq("id", raceId);

      if (error) {
        throw new Error(error.message);
      }
    },

    async recordNextLap(raceId: string) {
      const { data: race, error: raceError } = await supabase
        .from("race_cards")
        .select("id,status")
        .eq("id", raceId)
        .maybeSingle();

      if (raceError) {
        throw new Error(raceError.message);
      }

      if (!race) {
        throw new Error("레이스를 찾을 수 없습니다.");
      }

      if (race.status === "finished") {
        throw new Error("이미 종료된 레이스입니다.");
      }

      if (race.status === "paused") {
        throw new Error("정지 중에는 랩을 기록할 수 없습니다.");
      }

      const { data: lapRows, error: lapsError } = await supabase
        .from("lap_events")
        .select("id,race_id,station,event_type,event_order,recorded_at")
        .eq("race_id", raceId)
        .order("event_order", { ascending: true });

      if (lapsError) {
        throw new Error(lapsError.message);
      }

      const currentEvents = ((lapRows ?? []) as LapEventRow[]).map(toLapEvent);
      const nextStep = getNextLapStep(currentEvents);

      if (!nextStep) {
        throw new Error("기록할 랩이 없습니다.");
      }

      const now = new Date().toISOString();
      const { error: insertError } = await supabase.from("lap_events").insert({
        race_id: raceId,
        station: nextStep.station,
        event_type: nextStep.eventType,
        event_order: nextStep.eventOrder,
        recorded_at: now,
      });

      if (insertError) {
        throw new Error(insertError.message);
      }

      if (isFinalLapStep(nextStep)) {
        const { error: updateError } = await supabase
          .from("race_cards")
          .update({ finished_at: now, status: "finished" })
          .eq("id", raceId);

        if (updateError) {
          throw new Error(updateError.message);
        }
      }
    },

    async resume(raceId: string) {
      const { data: race, error: raceError } = await supabase
        .from("race_cards")
        .select("id,status,paused_at,paused_duration_ms")
        .eq("id", raceId)
        .maybeSingle();

      if (raceError) {
        throw new Error(raceError.message);
      }

      if (!race) {
        throw new Error("레이스를 찾을 수 없습니다.");
      }

      if (race.status !== "paused" || !race.paused_at) {
        throw new Error("정지된 레이스만 재개할 수 있습니다.");
      }

      const pausedMs = Date.now() - new Date(race.paused_at).getTime();
      const nextPausedDurationMs = (race.paused_duration_ms ?? 0) + Math.max(0, pausedMs);
      const { error } = await supabase
        .from("race_cards")
        .update({ paused_at: null, paused_duration_ms: nextPausedDurationMs, status: "running" })
        .eq("id", raceId);

      if (error) {
        throw new Error(error.message);
      }
    },

    async saveFinished(raceId: string) {
      const { data: race, error: raceError } = await supabase
        .from("race_cards")
        .select(RACE_CARD_SELECT)
        .eq("id", raceId)
        .maybeSingle();

      if (raceError) {
        throw new Error(raceError.message);
      }

      if (!race) {
        throw new Error("레이스를 찾을 수 없습니다.");
      }

      if (race.status !== "finished") {
        throw new Error("완료된 레이스만 저장할 수 있습니다.");
      }

      if (!race.finished_at) {
        throw new Error("종료 시간이 없는 레이스는 저장할 수 없습니다.");
      }

      const raceRow = race as RaceCardRow;
      const { data: existing, error: existingError } = await supabase
        .from("saved_races")
        .select("id")
        .eq("source_race_id", raceId)
        .maybeSingle();

      if (existingError) {
        throw new Error(existingError.message);
      }

      if (existing) {
        if (!raceRow.saved_at) {
          const { error } = await supabase.from("race_cards").update({ saved_at: new Date().toISOString() }).eq("id", raceId);

          if (error) {
            throw new Error(error.message);
          }
        }

        return;
      }

      const { data: lapRows, error: lapsError } = await supabase
        .from("lap_events")
        .select("id,race_id,station,event_type,event_order,recorded_at")
        .eq("race_id", raceId)
        .order("event_order", { ascending: true });

      if (lapsError) {
        throw new Error(lapsError.message);
      }

      const now = new Date().toISOString();
      const { error: insertError } = await supabase.from("saved_races").insert({
        user_id: raceRow.user_id,
        source_race_id: raceRow.id,
        name: raceRow.name,
        division: raceRow.division,
        age_group: raceRow.age_group,
        started_at: raceRow.started_at,
        finished_at: raceRow.finished_at,
        paused_duration_ms: raceRow.paused_duration_ms,
        lap_events: ((lapRows ?? []) as LapEventRow[]).map(toLapEvent),
        saved_at: now,
      });

      if (insertError) {
        throw new Error(insertError.message);
      }

      const { error: updateError } = await supabase.from("race_cards").update({ saved_at: now }).eq("id", raceId);

      if (updateError) {
        throw new Error(updateError.message);
      }
    },
  };
}
