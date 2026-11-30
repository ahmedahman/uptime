import { dayOfWeekFromIso } from "@/lib/utils/date";
import { findDayTemplate, findExercise } from "@/features/gym/lib/day-templates";
import {
  getWorkoutLogs,
  getCardioLogs,
  isWarmupCompleted,
} from "@/features/gym/lib/gym-store";
import type { DayType, SetScheme } from "@/types";

export interface DayViewExercise {
  id: string;
  name: string;
  muscleGroup: string;
  notes: string | null;
  scheme: SetScheme;
  sets: { setIndex: number; weightKg: number | null; reps: number | null; isPr: boolean }[];
  lastSession: { date: string; topWeightKg: number; topReps: number } | null;
}

export interface DayView {
  date: string;
  dayOfWeek: number;
  dayName: string;
  type: DayType;
  exercises: DayViewExercise[];
  warmupCompleted: boolean;
  cardioLogged: boolean;
}

export function getDayView(date: string): DayView {
  const dayOfWeek = dayOfWeekFromIso(date);
  const template = findDayTemplate(dayOfWeek);

  if (!template) {
    throw new Error(`No day template configured for dayOfWeek ${dayOfWeek}`);
  }

  const allWorkoutLogs = getWorkoutLogs();
  const priorLogs = allWorkoutLogs.filter((l) => l.date < date);

  // priorLogs isn't ordered, so track the most recent date seen per exercise.
  const lastSessionByExerciseId = new Map<
    string,
    { date: string; topWeightKg: number; topReps: number }
  >();
  for (const log of priorLogs) {
    const withWeight = log.sets.filter((s) => s.weightKg != null);
    if (withWeight.length === 0) continue;
    const top = withWeight.reduce((best, s) => ((s.weightKg ?? 0) > (best.weightKg ?? 0) ? s : best));
    const existing = lastSessionByExerciseId.get(log.exerciseId);
    if (!existing || log.date > existing.date) {
      lastSessionByExerciseId.set(log.exerciseId, {
        date: log.date,
        topWeightKg: top.weightKg ?? 0,
        topReps: top.reps ?? 0,
      });
    }
  }

  const exercises: DayViewExercise[] = template.exercises.map((dayExercise) => {
    const exercise = findExercise(dayExercise.exerciseSlug);
    if (!exercise) throw new Error(`Unknown exercise slug: ${dayExercise.exerciseSlug}`);

    const log = allWorkoutLogs.find((l) => l.date === date && l.exerciseId === exercise.slug);

    return {
      id: exercise.slug,
      name: exercise.name,
      muscleGroup: exercise.muscleGroup,
      notes: exercise.notes ?? null,
      scheme: dayExercise.scheme,
      sets: log?.sets ?? [],
      lastSession: lastSessionByExerciseId.get(exercise.slug) ?? null,
    };
  });

  return {
    date,
    dayOfWeek,
    dayName: template.dayName,
    type: template.type,
    exercises,
    warmupCompleted: isWarmupCompleted(date),
    cardioLogged: getCardioLogs().some((l) => l.date === date),
  };
}
