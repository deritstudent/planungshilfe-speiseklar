import type { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./auth";
import type { AllergenCode } from "./domain/allergens";
import type { MealSlot } from "./domain/types";
import { mondayOf } from "./domain/weeks";
import {
  countEntries,
  countUsers,
  findRecipeByTitle,
  insertChild,
  insertGroup,
  insertRecipe,
  insertUser,
  replacePlan,
} from "./repository";

const DEMO_USERS = [
  { username: "kueche", displayName: "Küchenleitung", role: "kitchen" as const, password: "kueche" },
  { username: "leitung", displayName: "Gruppenleitung", role: "group_lead" as const, password: "leitung" },
];

const DEMO_CHILDREN: Array<{ group: string; label: string; allergens: AllergenCode[] }> = [
  { group: "Gruppe Mond", label: "Kind A", allergens: ["milk"] },
  { group: "Gruppe Mond", label: "Kind B", allergens: ["celery"] },
  { group: "Gruppe Sonne", label: "Kind C", allergens: ["gluten", "eggs"] },
  { group: "Gruppe Sonne", label: "Kind D", allergens: ["fish"] },
];

const DEMO_RECIPES: Array<{ title: string; description: string; allergens: AllergenCode[] }> = [
  {
    title: "Pfannkuchen",
    description: "Eierkuchen mit Milch und Weizenmehl.",
    allergens: ["gluten", "eggs", "milk"],
  },
  { title: "Apfelspalten", description: "Roher Apfel, ohne weitere Zutaten.", allergens: [] },
  {
    title: "Gemüsesuppe",
    description: "Brühe mit Möhre, Lauch und Sellerie.",
    allergens: ["celery"],
  },
  { title: "Gurkensticks", description: "Frische Gurke.", allergens: [] },
  {
    title: "Fischstäbchen mit Kartoffelpüree",
    description: "Paniertes Fischfilet mit Kartoffeln und Milch.",
    allergens: ["fish", "gluten", "eggs"],
  },
  { title: "Reisbrei", description: "Milchreis mit Zucker.", allergens: ["milk"] },
  { title: "Linseneintopf", description: "Linsen mit Möhre und Kartoffel.", allergens: [] },
  { title: "Kräuterquark", description: "Quark mit Schnittlauch.", allergens: ["milk"] },
  {
    title: "Nudeln mit Tomatensoße",
    description: "Weizennudeln mit passierten Tomaten.",
    allergens: ["gluten"],
  },
  {
    title: "Reis mit Ofengemüse",
    description: "Reis mit Zucchini, Paprika und Möhre.",
    allergens: [],
  },
];

const DEMO_PLAN: Array<{ weekday: number; slot: MealSlot; title: string }> = [
  { weekday: 0, slot: "lunch", title: "Pfannkuchen" },
  { weekday: 0, slot: "snack", title: "Apfelspalten" },
  { weekday: 1, slot: "lunch", title: "Gemüsesuppe" },
  { weekday: 1, slot: "snack", title: "Gurkensticks" },
  { weekday: 2, slot: "lunch", title: "Fischstäbchen mit Kartoffelpüree" },
  { weekday: 2, slot: "snack", title: "Reisbrei" },
  { weekday: 3, slot: "lunch", title: "Linseneintopf" },
  { weekday: 3, slot: "snack", title: "Kräuterquark" },
  { weekday: 4, slot: "lunch", title: "Nudeln mit Tomatensoße" },
  { weekday: 4, slot: "snack", title: "Apfelspalten" },
];

/** Legt die fiktive Einrichtung an und füllt eine leere Kalenderwoche mit dem Beispielplan. */
export function seedIfEmpty(db: DatabaseSync, weekStart = mondayOf(new Date())): void {
  if (countUsers(db) === 0) {
    for (const user of DEMO_USERS) {
      insertUser(db, { ...user, passwordHash: hashPassword(user.password) });
    }
    const groupIds = new Map<string, number>();
    for (const name of ["Gruppe Mond", "Gruppe Sonne"]) {
      groupIds.set(name, insertGroup(db, name));
    }
    for (const child of DEMO_CHILDREN) {
      insertChild(db, {
        groupId: groupIds.get(child.group) ?? 0,
        label: child.label,
        allergens: child.allergens,
      });
    }
    for (const recipe of DEMO_RECIPES) insertRecipe(db, recipe);
  }

  if (countEntries(db, weekStart) > 0) return;
  const entries = DEMO_PLAN.map((entry) => {
    const recipe = findRecipeByTitle(db, entry.title);
    if (!recipe) throw new Error(`Seed-Gericht fehlt: ${entry.title}`);
    return { weekday: entry.weekday, slot: entry.slot, recipeId: recipe.id };
  });
  replacePlan(db, weekStart, entries);
}
