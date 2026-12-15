import { describe, expect, it } from "vitest";
import { findConflicts, type ConflictChild, type ConflictRecipe } from "./conflicts";

const recipes: ConflictRecipe[] = [
  { id: 1, title: "Pfannkuchen", allergens: ["gluten", "eggs", "milk"] },
  { id: 2, title: "Apfelspalten", allergens: [] },
];

const children: ConflictChild[] = [
  { id: 1, label: "Kind A", groupId: 1, groupName: "Gruppe Mond", allergens: ["milk"] },
  { id: 2, label: "Kind C", groupId: 2, groupName: "Gruppe Sonne", allergens: ["gluten", "eggs"] },
  { id: 3, label: "Kind B", groupId: 1, groupName: "Gruppe Mond", allergens: [] },
];

describe("findConflicts", () => {
  it("meldet nur die Schnittmenge und behält die Reihenfolge des Gerichts", () => {
    const conflicts = findConflicts(
      [{ weekday: 0, slot: "lunch", recipeId: 1 }],
      recipes,
      children,
    );

    expect(conflicts).toEqual([
      {
        weekday: 0,
        slot: "lunch",
        recipeId: 1,
        recipeTitle: "Pfannkuchen",
        groupId: 1,
        groupName: "Gruppe Mond",
        childId: 1,
        childLabel: "Kind A",
        allergens: ["milk"],
      },
      {
        weekday: 0,
        slot: "lunch",
        recipeId: 1,
        recipeTitle: "Pfannkuchen",
        groupId: 2,
        groupName: "Gruppe Sonne",
        childId: 2,
        childLabel: "Kind C",
        allergens: ["gluten", "eggs"],
      },
    ]);
  });

  it("meldet kein Kind ohne passende Allergene", () => {
    const conflicts = findConflicts(
      [{ weekday: 0, slot: "lunch", recipeId: 1 }],
      recipes,
      children,
    );
    expect(conflicts.map((conflict) => conflict.childLabel)).not.toContain("Kind B");
  });

  it("meldet nichts, wenn das Gericht keine Allergene trägt", () => {
    expect(
      findConflicts([{ weekday: 0, slot: "snack", recipeId: 2 }], recipes, children),
    ).toEqual([]);
  });

  it("übergeht einen Eintrag, dessen Gericht fehlt", () => {
    expect(
      findConflicts([{ weekday: 1, slot: "lunch", recipeId: 99 }], recipes, children),
    ).toEqual([]);
  });

  it("sortiert nach Tag, Mahlzeit, Gruppe und Kind", () => {
    const conflicts = findConflicts(
      [
        { weekday: 1, slot: "snack", recipeId: 1 },
        { weekday: 0, slot: "lunch", recipeId: 1 },
      ],
      recipes,
      children,
    );
    expect(conflicts.map((conflict) => [conflict.weekday, conflict.slot, conflict.childLabel])).toEqual([
      [0, "lunch", "Kind A"],
      [0, "lunch", "Kind C"],
      [1, "snack", "Kind A"],
      [1, "snack", "Kind C"],
    ]);
  });
});
