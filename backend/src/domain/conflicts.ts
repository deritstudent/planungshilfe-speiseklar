import { overlappingAllergens, type AllergenCode } from "./allergens";
import type { Conflict, MealSlot } from "./types";

export type ConflictRecipe = {
  id: number;
  title: string;
  allergens: readonly AllergenCode[];
};

export type ConflictChild = {
  id: number;
  label: string;
  groupId: number;
  groupName: string;
  allergens: readonly AllergenCode[];
};

export type ConflictEntry = {
  weekday: number;
  slot: MealSlot;
  recipeId: number;
};

const SLOT_ORDER: Record<MealSlot, number> = { lunch: 0, snack: 1 };

/**
 * Vergleicht einen einrichtungsweiten Speiseplan mit den Allergenen der Kinder.
 * Ein Konflikt liegt vor, wenn die Schnittmenge aus den Allergenen des Gerichts
 * und den Allergenen des Kindes nicht leer ist. Die Funktion ist rein.
 */
export function findConflicts(
  entries: readonly ConflictEntry[],
  recipes: readonly ConflictRecipe[],
  children: readonly ConflictChild[],
): Conflict[] {
  const recipesById = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  const conflicts: Conflict[] = [];

  for (const entry of entries) {
    const recipe = recipesById.get(entry.recipeId);
    if (!recipe) continue;

    for (const child of children) {
      const allergens = overlappingAllergens(recipe.allergens, child.allergens);
      if (allergens.length === 0) continue;
      conflicts.push({
        weekday: entry.weekday,
        slot: entry.slot,
        recipeId: recipe.id,
        recipeTitle: recipe.title,
        groupId: child.groupId,
        groupName: child.groupName,
        childId: child.id,
        childLabel: child.label,
        allergens,
      });
    }
  }

  return conflicts.sort(
    (left, right) =>
      left.weekday - right.weekday ||
      SLOT_ORDER[left.slot] - SLOT_ORDER[right.slot] ||
      left.groupName.localeCompare(right.groupName, "de") ||
      left.childLabel.localeCompare(right.childLabel, "de"),
  );
}
