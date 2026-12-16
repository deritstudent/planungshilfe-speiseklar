import type { DatabaseSync } from "node:sqlite";
import { findConflicts } from "./domain/conflicts";
import { DomainError } from "./domain/errors";
import type {
  Child,
  Conflict,
  Group,
  MealSlot,
  PlanEntry,
  Recipe,
  Role,
} from "./domain/types";
import { insertId, readAllergens, writeAllergens } from "./db";
import type { AllergenCode } from "./domain/allergens";

type UserRow = {
  id: number;
  username: string;
  display_name: string;
  role: Role;
  password_hash: string;
};

export type StoredUser = {
  id: number;
  username: string;
  displayName: string;
  role: Role;
  passwordHash: string;
};

export function findUserByUsername(db: DatabaseSync, username: string): StoredUser | undefined {
  const row = db
    .prepare(
      "SELECT id, username, display_name, role, password_hash FROM users WHERE username = ?",
    )
    .get(username) as UserRow | undefined;
  if (!row) return undefined;
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    passwordHash: row.password_hash,
  };
}

export function insertUser(
  db: DatabaseSync,
  input: { username: string; displayName: string; role: Role; passwordHash: string },
): number {
  const result = db
    .prepare(
      "INSERT INTO users (username, display_name, role, password_hash) VALUES (?, ?, ?, ?)",
    )
    .run(input.username, input.displayName, input.role, input.passwordHash);
  return insertId(result);
}

export function countUsers(db: DatabaseSync): number {
  const row = db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number };
  return row.n;
}

export function insertGroup(db: DatabaseSync, name: string): number {
  return insertId(db.prepare("INSERT INTO groups (name) VALUES (?)").run(name));
}

export function listGroups(db: DatabaseSync): Group[] {
  const groupRows = db.prepare("SELECT id, name FROM groups ORDER BY name").all() as Array<{
    id: number;
    name: string;
  }>;
  const children = listChildren(db);
  return groupRows.map((group) => ({
    id: group.id,
    name: group.name,
    children: children.filter((child) => child.groupId === group.id),
  }));
}

export function listChildren(db: DatabaseSync): Child[] {
  const rows = db
    .prepare(
      `SELECT c.id, c.group_id, c.label, c.allergens, g.name AS group_name
       FROM children c
       JOIN groups g ON g.id = c.group_id
       ORDER BY g.name, c.label`,
    )
    .all() as Array<{
    id: number;
    group_id: number;
    label: string;
    allergens: string;
    group_name: string;
  }>;
  return rows.map((row) => ({
    id: row.id,
    groupId: row.group_id,
    groupName: row.group_name,
    label: row.label,
    allergens: readAllergens(row.allergens),
  }));
}

export function insertChild(
  db: DatabaseSync,
  input: { groupId: number; label: string; allergens: AllergenCode[] },
): Child {
  const group = db.prepare("SELECT id, name FROM groups WHERE id = ?").get(input.groupId) as
    | { id: number; name: string }
    | undefined;
  if (!group) throw new DomainError("Die Gruppe gibt es nicht");
  const id = insertId(
    db
      .prepare("INSERT INTO children (group_id, label, allergens) VALUES (?, ?, ?)")
      .run(input.groupId, input.label, writeAllergens(input.allergens)),
  );
  return {
    id,
    groupId: group.id,
    groupName: group.name,
    label: input.label,
    allergens: input.allergens,
  };
}

export function deleteChild(db: DatabaseSync, id: number): boolean {
  const result = db.prepare("DELETE FROM children WHERE id = ?").run(id);
  return result.changes > 0;
}

export function listRecipes(db: DatabaseSync): Recipe[] {
  const rows = db
    .prepare("SELECT id, title, description, allergens FROM recipes ORDER BY title")
    .all() as Array<{ id: number; title: string; description: string; allergens: string }>;
  return rows.map(mapRecipe);
}

export function findRecipeByTitle(db: DatabaseSync, title: string): Recipe | undefined {
  const row = db
    .prepare("SELECT id, title, description, allergens FROM recipes WHERE title = ?")
    .get(title) as { id: number; title: string; description: string; allergens: string } | undefined;
  return row ? mapRecipe(row) : undefined;
}

export function insertRecipe(
  db: DatabaseSync,
  input: { title: string; description: string; allergens: AllergenCode[] },
): Recipe {
  const id = insertId(
    db
      .prepare("INSERT INTO recipes (title, description, allergens) VALUES (?, ?, ?)")
      .run(input.title, input.description, writeAllergens(input.allergens)),
  );
  return { id, ...input };
}

export function updateRecipe(
  db: DatabaseSync,
  id: number,
  input: { title: string; description: string; allergens: AllergenCode[] },
): Recipe {
  const result = db
    .prepare("UPDATE recipes SET title = ?, description = ?, allergens = ? WHERE id = ?")
    .run(input.title, input.description, writeAllergens(input.allergens), id);
  if (result.changes === 0) throw new DomainError("Das Gericht gibt es nicht");
  return { id, ...input };
}

export function deleteRecipe(db: DatabaseSync, id: number): void {
  const used = db.prepare("SELECT COUNT(*) AS n FROM plan_entries WHERE recipe_id = ?").get(id) as {
    n: number;
  };
  if (used.n > 0) {
    throw new DomainError("Das Gericht steht noch im Plan und kann nicht gelöscht werden");
  }
  const result = db.prepare("DELETE FROM recipes WHERE id = ?").run(id);
  if (result.changes === 0) throw new DomainError("Das Gericht gibt es nicht");
}

export function listEntries(db: DatabaseSync, weekStart: string): PlanEntry[] {
  const rows = db
    .prepare(
      `SELECT p.weekday, p.slot, p.recipe_id, r.title AS recipe_title
       FROM plan_entries p
       JOIN recipes r ON r.id = p.recipe_id
       WHERE p.week_start = ?
       ORDER BY p.weekday, CASE p.slot WHEN 'lunch' THEN 0 ELSE 1 END`,
    )
    .all(weekStart) as Array<{
    weekday: number;
    slot: MealSlot;
    recipe_id: number;
    recipe_title: string;
  }>;
  return rows.map((row) => ({
    weekday: row.weekday,
    slot: row.slot,
    recipeId: row.recipe_id,
    recipeTitle: row.recipe_title,
  }));
}

export function countEntries(db: DatabaseSync, weekStart: string): number {
  const row = db
    .prepare("SELECT COUNT(*) AS n FROM plan_entries WHERE week_start = ?")
    .get(weekStart) as { n: number };
  return row.n;
}

export function replacePlan(
  db: DatabaseSync,
  weekStart: string,
  entries: Array<{ weekday: number; slot: MealSlot; recipeId: number }>,
): void {
  const keys = new Set(entries.map((entry) => `${entry.weekday}:${entry.slot}`));
  if (entries.length !== 10 || keys.size !== 10) {
    throw new DomainError("Der Plan braucht genau ein Mittagessen und eine Zwischenmahlzeit je Werktag");
  }
  const known = db.prepare("SELECT id FROM recipes").all() as Array<{ id: number }>;
  const knownIds = new Set(known.map((recipe) => recipe.id));
  for (const entry of entries) {
    if (!knownIds.has(entry.recipeId)) throw new DomainError("Ein Gericht im Plan gibt es nicht");
  }

  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM plan_entries WHERE week_start = ?").run(weekStart);
    const insert = db.prepare(
      "INSERT INTO plan_entries (week_start, weekday, slot, recipe_id) VALUES (?, ?, ?, ?)",
    );
    for (const entry of entries) {
      insert.run(weekStart, entry.weekday, entry.slot, entry.recipeId);
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function listConflicts(db: DatabaseSync, weekStart: string): Conflict[] {
  return findConflicts(listEntries(db, weekStart), listRecipes(db), listChildren(db));
}

function mapRecipe(row: { id: number; title: string; description: string; allergens: string }): Recipe {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    allergens: readAllergens(row.allergens),
  };
}
