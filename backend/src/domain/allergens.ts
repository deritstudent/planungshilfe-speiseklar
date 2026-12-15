/**
 * Kurzformen der 14 Stoffe aus Anhang II der Verordnung (EU) Nr. 1169/2011.
 * Ausnahmen und der Schwellenwert für Schwefeldioxid werden hier nicht abgebildet.
 * Die Küchenleitung kennzeichnet ein Gericht, wenn der Stoff in der Rezeptur vorkommt.
 */
export const ALLERGEN_CODES = [
  "gluten",
  "crustaceans",
  "eggs",
  "fish",
  "peanuts",
  "soy",
  "milk",
  "nuts",
  "celery",
  "mustard",
  "sesame",
  "sulphites",
  "lupin",
  "molluscs",
] as const;

export type AllergenCode = (typeof ALLERGEN_CODES)[number];

export const ALLERGENS: ReadonlyArray<{ code: AllergenCode; label: string }> = [
  { code: "gluten", label: "Glutenhaltiges Getreide" },
  { code: "crustaceans", label: "Krebstiere" },
  { code: "eggs", label: "Eier" },
  { code: "fish", label: "Fische" },
  { code: "peanuts", label: "Erdnüsse" },
  { code: "soy", label: "Sojabohnen" },
  { code: "milk", label: "Milch" },
  { code: "nuts", label: "Schalenfrüchte" },
  { code: "celery", label: "Sellerie" },
  { code: "mustard", label: "Senf" },
  { code: "sesame", label: "Sesamsamen" },
  { code: "sulphites", label: "Schwefeldioxid und Sulphite" },
  { code: "lupin", label: "Lupinen" },
  { code: "molluscs", label: "Weichtiere" },
];

const ALLERGEN_SET = new Set<string>(ALLERGEN_CODES);

export function isAllergenCode(value: string): value is AllergenCode {
  return ALLERGEN_SET.has(value);
}

export function allergenLabel(code: AllergenCode): string {
  return ALLERGENS.find((item) => item.code === code)?.label ?? code;
}

/** Allergene des Gerichts, die das Kind ebenfalls trägt, in der Reihenfolge des Gerichts. */
export function overlappingAllergens(
  recipeAllergens: readonly AllergenCode[],
  childAllergens: readonly AllergenCode[],
): AllergenCode[] {
  const childSet = new Set(childAllergens);
  return recipeAllergens.filter((code) => childSet.has(code));
}
