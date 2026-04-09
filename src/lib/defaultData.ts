import { Movement, Template, Workout } from "@/types";
import { format, subDays } from "date-fns";

export const DEFAULT_MOVEMENTS: Omit<Movement, "id">[] = [
  // Legs
  { name: "Squat", category: "Legs", isCustom: false },
  { name: "Leg Press", category: "Legs", isCustom: false },
  { name: "Romanian Deadlift", category: "Legs", isCustom: false },
  { name: "Leg Extension", category: "Legs", isCustom: false },
  { name: "Leg Curl", category: "Legs", isCustom: false },
  // Back
  { name: "Deadlift", category: "Back", isCustom: false },
  { name: "Pull-Up", category: "Back", isCustom: false },
  { name: "Lat Pulldown", category: "Back", isCustom: false },
  { name: "Barbell Row", category: "Back", isCustom: false },
  // Chest
  { name: "Bench Press", category: "Chest", isCustom: false },
  { name: "Incline Bench Press", category: "Chest", isCustom: false },
  { name: "Push-Up", category: "Chest", isCustom: false },
  // Shoulders
  { name: "Overhead Press", category: "Shoulders", isCustom: false },
  { name: "Lateral Raise", category: "Shoulders", isCustom: false },
  // Arms
  { name: "Bicep Curl", category: "Arms", isCustom: false },
  { name: "Tricep Pushdown", category: "Arms", isCustom: false },
  // Core
  { name: "Plank", category: "Core", isCustom: false },
  { name: "Hanging Leg Raise", category: "Core", isCustom: false },
];

export const DEFAULT_TEMPLATES: Omit<Template, "id">[] = [
  {
    name: "Majestic Full Body A",
    createdAt: Date.now(),
    order: 1,
    entries: [
      { movementName: "Squat", reps: 8, weight: 60, unit: "kg" },
      { movementName: "Bench Press", reps: 8, weight: 40, unit: "kg" },
      { movementName: "Lat Pulldown", reps: 10, weight: 45, unit: "kg" },
    ]
  },
  {
    name: "Majestic Full Body B",
    createdAt: Date.now(),
    order: 2,
    entries: [
      { movementName: "Deadlift", reps: 5, weight: 80, unit: "kg" },
      { movementName: "Overhead Press", reps: 8, weight: 30, unit: "kg" },
      { movementName: "Pull-Up", reps: 10, weight: 0, unit: "kg" },
    ]
  }
];

export const DEMO_WORKOUTS: Omit<Workout, "id">[] = [
  {
    date: format(subDays(new Date(), 2), "yyyy-MM-dd"),
    createdAt: subDays(new Date(), 2).getTime(),
    completed: true,
    entries: [
      { id: "1", movementName: "Squat", reps: 8, weight: 60, unit: "kg", createdAt: Date.now() },
      { id: "2", movementName: "Squat", reps: 8, weight: 60, unit: "kg", createdAt: Date.now() },
      { id: "3", movementName: "Bench Press", reps: 10, weight: 40, unit: "kg", createdAt: Date.now() },
      { id: "4", movementName: "Bench Press", reps: 10, weight: 40, unit: "kg", createdAt: Date.now() },
    ]
  },
  {
    date: format(subDays(new Date(), 5), "yyyy-MM-dd"),
    createdAt: subDays(new Date(), 5).getTime(),
    completed: true,
    entries: [
      { id: "5", movementName: "Deadlift", reps: 5, weight: 80, unit: "kg", createdAt: Date.now() },
      { id: "6", movementName: "Deadlift", reps: 5, weight: 85, unit: "kg", createdAt: Date.now() },
      { id: "7", movementName: "Overhead Press", reps: 8, weight: 30, unit: "kg", createdAt: Date.now() },
      { id: "8", movementName: "Pull-Up", reps: 8, weight: 0, unit: "kg", createdAt: Date.now() },
    ]
  }
];
