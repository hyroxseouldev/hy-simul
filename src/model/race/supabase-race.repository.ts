import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { getNextLapStep, isFinalLapStep } from "./hyrox-laps";
import type { CreateRaceInput, LapEvent, RaceCard, RaceRepository, RaceStatus } from "./race.types";

type RaceCardRow = {
  id: string;
  user_id: string;
  name: string;
  division: string;
  started_at: string;
  finished_at: string | null;
  status: RaceStatus;
  created_at: string;
};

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
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    status: row.status,
    createdAt: row.created_at,
    lapEvents,
  };
}

export function createSupabaseRaceRepository(supabase: SupabaseClient): RaceRepository {
  return {
    async listByCurrentUser() {
      const { data: races, error: racesError } = await supabase
        .from("race_cards")
        .select("id,user_id,name,division,started_at,finished_at,status,created_at")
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

    async create(input: CreateRaceInput) {
      const { count, error: countError } = await supabase
        .from("race_cards")
        .select("id", { count: "exact", head: true })
        .eq("status", "running");

      if (countError) {
        throw new Error(countError.message);
      }

      if ((count ?? 0) >= 10) {
        throw new Error("동시에 실행 가능한 카드는 최대 10개입니다.");
      }

      const { error } = await supabase.from("race_cards").insert({
        user_id: input.userId,
        name: input.name,
        division: input.division,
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
        throw new Error("레이스 카드를 찾을 수 없습니다.");
      }

      if (race.status === "finished") {
        throw new Error("이미 종료된 카드입니다.");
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
  };
}
