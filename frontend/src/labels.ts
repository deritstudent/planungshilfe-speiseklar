export const DAYS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag"];

export const SLOTS = [
  { id: "lunch" as const, label: "Mittagessen" },
  { id: "snack" as const, label: "Zwischenmahlzeit" },
];

export function formatWeek(weekStart: string): string {
  const [year, month, day] = weekStart.split("-");
  return `Woche ab ${day}.${month}.${year}`;
}

export function roleLabel(role: "kitchen" | "group_lead"): string {
  return role === "kitchen" ? "Küchenleitung" : "Gruppenleitung";
}
