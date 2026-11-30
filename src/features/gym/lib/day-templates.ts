import type { DayConfig, DayExerciseConfig, ExerciseConfig } from "@/types";

/** `heavy` exercises get 2-3 min rest; everything else 60-90 sec. */
const sets = (
  exerciseSlug: string,
  count: number,
  repRange: string,
  heavy = false,
): DayExerciseConfig => ({ exerciseSlug, scheme: { count, repRange, heavy } });

export const EXERCISES: ExerciseConfig[] = [
  { slug: "leg-press", name: "Leg press", muscleGroup: "quads" },
  {
    slug: "dumbbell-rdl",
    name: "Dumbbell RDL",
    muscleGroup: "hamstrings",
    notes: "Never to failure: stop 1–2 reps short on every set. Push hips back, keep your back flat.",
  },
  { slug: "hamstring-curl", name: "Hamstring curl", muscleGroup: "hamstrings", notes: "Seated if available." },
  { slug: "leg-extension", name: "Leg extension", muscleGroup: "quads" },
  { slug: "hip-abductor", name: "Abductor", muscleGroup: "hips" },
  { slug: "hip-adductor", name: "Adductor", muscleGroup: "hips" },
  {
    slug: "calf-raise",
    name: "Calf raise (leg press)",
    muscleGroup: "calves",
    notes: "Knees nearly straight, full stretch.",
  },
  { slug: "cable-crunch", name: "Cable crunch", muscleGroup: "abs" },
  {
    slug: "side-bend",
    name: "Plate side bend",
    muscleGroup: "obliques",
    notes: "Sets are per side. Plate in one hand only.",
  },
  { slug: "incline-dumbbell-press", name: "Incline dumbbell press", muscleGroup: "chest" },
  {
    slug: "one-arm-row",
    name: "One-arm chest-supported row (to hip)",
    muscleGroup: "back",
    notes: "Reach fully forward, then drive the elbow to your hip. Sets are per side.",
  },
  { slug: "chest-fly", name: "Chest fly", muscleGroup: "chest" },
  { slug: "flared-elbow-row", name: "Chest-supported row (elbows flared)", muscleGroup: "back" },
  { slug: "lateral-raise", name: "Leaning dumbbell lateral raise", muscleGroup: "shoulders" },
  {
    slug: "overhead-tricep-extension",
    name: "Overhead tricep extension",
    muscleGroup: "triceps",
    notes: "Alternate sets with your curls.",
  },
  { slug: "bicep-curl", name: "Bicep curl", muscleGroup: "biceps", notes: "Seated or standing." },
  { slug: "hammer-curl", name: "Hammer curl", muscleGroup: "biceps" },
  {
    slug: "rear-delt-fly",
    name: "Rear delt fly",
    muscleGroup: "shoulders",
    notes: "First to drop if you're running past 8:30.",
  },
  { slug: "wrist-curls", name: "Wrist curl", muscleGroup: "forearms", notes: "Alternate with reverse wrist curl." },
  { slug: "reverse-wrist-curls", name: "Reverse wrist curl", muscleGroup: "forearms" },
];

const lowerDay = [
  sets("leg-press", 3, "6-10", true),
  sets("dumbbell-rdl", 3, "6-10", true),
  sets("hamstring-curl", 3, "6-10"),
  sets("leg-extension", 3, "6-10"),
  sets("hip-abductor", 2, "8-12"),
  sets("hip-adductor", 2, "8-12"),
  sets("calf-raise", 4, "8-12"),
  sets("cable-crunch", 3, "8-12"),
  sets("side-bend", 2, "8-12"),
];

/** Both upper days are identical apart from the curl variation. */
const upperDay = (curlSlug: string) => [
  sets("incline-dumbbell-press", 3, "6-10", true),
  sets("one-arm-row", 3, "6-10", true),
  sets("chest-fly", 3, "8-12"),
  sets("flared-elbow-row", 3, "6-10", true),
  sets("lateral-raise", 4, "8-12"),
  sets("overhead-tricep-extension", 3, "6-10"),
  sets(curlSlug, 3, "6-10"),
  sets("rear-delt-fly", 2, "8-12"),
  sets("wrist-curls", 2, "8-12"),
  sets("reverse-wrist-curls", 2, "8-12"),
];

export const DAY_TEMPLATES: DayConfig[] = [
  { dayOfWeek: 1, dayName: "Lower", type: "LIFT", exercises: lowerDay },
  { dayOfWeek: 2, dayName: "Upper A", type: "LIFT", exercises: upperDay("bicep-curl") },
  { dayOfWeek: 3, dayName: "Rest", type: "REST", exercises: [] },
  { dayOfWeek: 4, dayName: "Lower", type: "LIFT", exercises: lowerDay },
  { dayOfWeek: 5, dayName: "Upper B", type: "LIFT", exercises: upperDay("hammer-curl") },
  { dayOfWeek: 6, dayName: "Cardio", type: "CARDIO", exercises: [] },
  { dayOfWeek: 0, dayName: "Rest", type: "REST", exercises: [] },
];

export function findDayTemplate(dayOfWeek: number): DayConfig | undefined {
  return DAY_TEMPLATES.find((d) => d.dayOfWeek === dayOfWeek);
}

export function findExercise(slug: string): ExerciseConfig | undefined {
  return EXERCISES.find((e) => e.slug === slug);
}
