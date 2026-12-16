import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { isAllergenCode, type AllergenCode } from "./domain/allergens";

export function openDatabase(filename: string): DatabaseSync {
  if (filename !== ":memory:") {
    mkdirSync(dirname(filename), { recursive: true });
  }
  const db = new DatabaseSync(filename);
  db.exec("PRAGMA foreign_keys = ON");
  return db;
}

export function migrate(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('kitchen', 'group_lead')),
      password_hash TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS groups (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS children (
      id INTEGER PRIMARY KEY,
      group_id INTEGER NOT NULL REFERENCES groups(id),
      label TEXT NOT NULL,
      allergens TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS recipes (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      allergens TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS plan_entries (
      id INTEGER PRIMARY KEY,
      week_start TEXT NOT NULL,
      weekday INTEGER NOT NULL CHECK (weekday BETWEEN 0 AND 4),
      slot TEXT NOT NULL CHECK (slot IN ('lunch', 'snack')),
      recipe_id INTEGER NOT NULL REFERENCES recipes(id),
      UNIQUE (week_start, weekday, slot)
    );
  `);
}

export function readAllergens(value: string): AllergenCode[] {
  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item): item is AllergenCode => typeof item === "string" && isAllergenCode(item));
}

export function writeAllergens(allergens: readonly AllergenCode[]): string {
  return JSON.stringify(allergens);
}

export function insertId(result: { lastInsertRowid: number | bigint }): number {
  return Number(result.lastInsertRowid);
}
