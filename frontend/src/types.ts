export type Role = "kitchen" | "group_lead";

export type SessionUser = {
  id: number;
  username: string;
  displayName: string;
  role: Role;
};

export type Allergen = {
  code: string;
  label: string;
};

export type Recipe = {
  id: number;
  title: string;
  description: string;
  allergens: string[];
};

export type Child = {
  id: number;
  groupId: number;
  groupName: string;
  label: string;
  allergens: string[];
};

export type Group = {
  id: number;
  name: string;
  children: Child[];
};

export type PlanEntry = {
  weekday: number;
  slot: "lunch" | "snack";
  recipeId: number;
  recipeTitle: string;
};

export type Conflict = {
  weekday: number;
  slot: "lunch" | "snack";
  recipeId: number;
  recipeTitle: string;
  groupId: number;
  groupName: string;
  childId: number;
  childLabel: string;
  allergens: string[];
};

export type WeekPlan = {
  weekStart: string;
  previousWeek: string;
  nextWeek: string;
  entries: PlanEntry[];
  conflicts: Conflict[];
};
