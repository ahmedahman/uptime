import { readCollection, writeCollection, readValue, writeValue } from "@/lib/local-store";

export interface StoredSet {
  setIndex: number;
  weightKg: number | null;
  reps: number | null;
  isPr: boolean;
}

export interface StoredWorkoutLog {
  date: string;
  dayOfWeek: number;
  exerciseId: string;
  sets: StoredSet[];
}

export interface StoredCardioLog {
  date: string;
  activityType: string;
  durationMinutes: number;
}

const WORKOUT_LOGS_KEY = "workout-logs";
const CARDIO_LOGS_KEY = "cardio-logs";
const WARMUP_DATES_KEY = "warmup-completed-dates";

export function getWorkoutLogs(): StoredWorkoutLog[] {
  return readCollection<StoredWorkoutLog>(WORKOUT_LOGS_KEY);
}

/** Replaces (or creates) the log for this exercise+date, computing each set's PR status. */
export function saveWorkoutLog(
  date: string,
  dayOfWeek: number,
  exerciseId: string,
  sets: { setIndex: number; weightKg: number | null; reps: number | null }[],
): StoredWorkoutLog {
  const logs = getWorkoutLogs();
  const otherLogs = logs.filter((l) => !(l.exerciseId === exerciseId && l.date === date));

  // PR check: does any OTHER session's set for this exercise already match or beat
  // this weight at an equal-or-greater rep count? Compares against other sessions
  // only, never against sibling sets saved in this same call.
  const priorSets = otherLogs.filter((l) => l.exerciseId === exerciseId).flatMap((l) => l.sets);

  const nextSets: StoredSet[] = sets.map((s) => {
    const isPr =
      s.weightKg != null && s.reps != null
        ? !priorSets.some((p) => p.weightKg != null && p.weightKg >= s.weightKg! && (p.reps ?? 0) >= s.reps!)
        : false;
    return { ...s, isPr };
  });

  const nextLog: StoredWorkoutLog = { date, dayOfWeek, exerciseId, sets: nextSets };
  writeCollection(WORKOUT_LOGS_KEY, [...otherLogs, nextLog]);
  return nextLog;
}

export function getCardioLogs(): StoredCardioLog[] {
  return readCollection<StoredCardioLog>(CARDIO_LOGS_KEY);
}

export function saveCardioLog(log: StoredCardioLog): void {
  const logs = getCardioLogs().filter((l) => l.date !== log.date);
  writeCollection(CARDIO_LOGS_KEY, [...logs, log]);
}

export function isWarmupCompleted(date: string): boolean {
  return readValue<string[]>(WARMUP_DATES_KEY, []).includes(date);
}

export function setWarmupCompleted(date: string, completed: boolean): void {
  const dates = readValue<string[]>(WARMUP_DATES_KEY, []);
  const next = completed ? [...new Set([...dates, date])] : dates.filter((d) => d !== date);
  writeValue(WARMUP_DATES_KEY, next);
}
