export type DayType = "LIFT" | "REST" | "CARDIO";

export interface SetScheme {
  count: number;
  repRange: string;
  heavy: boolean;
}

export interface ExerciseConfig {
  slug: string;
  name: string;
  muscleGroup: string;
  notes?: string;
}

export interface DayExerciseConfig {
  exerciseSlug: string;
  scheme: SetScheme;
}

export interface DayConfig {
  dayOfWeek: number; // 0 = Sunday .. 6 = Saturday
  dayName: string;
  type: DayType;
  exercises: DayExerciseConfig[];
}

export interface SetInput {
  setIndex: number;
  weightKg: number | null;
  reps: number | null;
}

export interface MacroTargets {
  bmr: number;
  calories: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
}
