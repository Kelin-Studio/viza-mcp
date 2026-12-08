/**
 * Calendar-day arithmetic in UTC. A day is a whole number: days since 1970-01-01.
 * Every tool works in whole days so time zones and daylight saving never matter.
 */

const MS_PER_DAY = 86_400_000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export type DayNumber = number;

/** Parse a strict YYYY-MM-DD date. Throws a readable error for anything else, including 2026-02-30. */
export function parseDate(text: string): DayNumber {
  const match = ISO_DATE.exec(text);
  if (!match) throw new Error(`"${text}" is not a date. Use YYYY-MM-DD, for example 2026-03-15.`);
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    throw new Error(`"${text}" is not a real calendar date.`);
  }
  return ms / MS_PER_DAY;
}

export function formatDate(day: DayNumber): string {
  return new Date(day * MS_PER_DAY).toISOString().slice(0, 10);
}

export function todayUtc(): DayNumber {
  return Math.floor(Date.now() / MS_PER_DAY);
}

/** Add calendar months. A day that does not exist in the target month moves to its last day (31 Aug + 6 months = 28 Feb). */
export function addMonths(day: DayNumber, months: number): DayNumber {
  const start = new Date(day * MS_PER_DAY);
  const target = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(start.getUTCDate(), lastDay));
  return target.getTime() / MS_PER_DAY;
}

export function addYears(day: DayNumber, years: number): DayNumber {
  return addMonths(day, years * 12);
}
