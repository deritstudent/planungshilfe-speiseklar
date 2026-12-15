import { DomainError } from "./errors";

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseIsoDate(value: string): Date {
  const match = DATE.exec(value);
  if (!match) {
    throw new DomainError("Das Datum hat nicht die Form JJJJ-MM-TT");
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw new DomainError("Das Datum ist ungültig");
  }
  return date;
}

export function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Montag der Kalenderwoche, in der das übergebene Datum liegt. */
export function mondayOf(date: Date): string {
  const local = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const weekday = local.getDay();
  const diff = weekday === 0 ? -6 : 1 - weekday;
  local.setDate(local.getDate() + diff);
  return formatIsoDate(local);
}

export function assertMonday(weekStart: string): void {
  const date = parseIsoDate(weekStart);
  if (date.getDay() !== 1) {
    throw new DomainError("Die Woche muss an einem Montag beginnen");
  }
}

export function shiftWeek(weekStart: string, weeks: number): string {
  assertMonday(weekStart);
  const date = parseIsoDate(weekStart);
  date.setDate(date.getDate() + weeks * 7);
  return formatIsoDate(date);
}
