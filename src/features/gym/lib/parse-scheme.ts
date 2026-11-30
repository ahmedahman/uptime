import type { SetScheme } from "@/types";

export interface ParsedScheme {
  setCount: number;
  setLabels: string[];
  estimatedMinutes: number;
}

// Rough heuristic, purely informational — a number to self-pace against, not a timer.
const MINUTES_PER_SET_HEAVY = 3; // 2-3 min rest plus the set
const MINUTES_PER_SET_LIGHT = 2; // 60-90 sec rest plus the set

export function parseScheme({ count, repRange, heavy }: SetScheme): ParsedScheme {
  return {
    setCount: count,
    setLabels: Array.from({ length: count }, (_, i) => `Set ${i + 1} · ${repRange} reps`),
    estimatedMinutes: count * (heavy ? MINUTES_PER_SET_HEAVY : MINUTES_PER_SET_LIGHT),
  };
}
