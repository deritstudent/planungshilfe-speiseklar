import type { AllergenCode } from "./allergens";

export type Role = "kitchen" | "group_lead";

export type MealSlot = "lunch" | "snack";

export type Recipe = {
  id: number;
  title: string;
  description: string;
  allergens: AllergenCode[];
};

export type Child = {
  id: number;
  groupId: number;
  groupName: string;
  label: string;
  allergens: AllergenCode[];
};

export type Group = {
  id: number;
  name: string;
  children: Child[];
};

export type PlanEntry = {
  weekday: number;
  slot: MealSlot;
  recipeId: number;
  recipeTitle: string;
};

export type Conflict = {
  weekday: number;
  slot: MealSlot;
  recipeId: number;
  recipeTitle: string;
  groupId: number;
  groupName: string;
  childId: number;
  childLabel: string;
  allergens: AllergenCode[];
};

export type WeekPlan = {
  weekStart: string;
  previousWeek: string;
  nextWeek: string;
  entries: PlanEntry[];
  conflicts: Conflict[];
};

export type SessionUser = {
  id: number;
  username: string;
  displayName: string;
  role: Role;
};
