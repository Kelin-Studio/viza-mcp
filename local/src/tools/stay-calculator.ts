import { type DayNumber, formatDate, parseDate, todayUtc } from "../dates.ts";

/**
 * Schengen short-stay rule: at most 90 days in any rolling 180-day period.
 * Source: Schengen Borders Code (Regulation (EU) 2016/399), Article 6(1) and Annex II.
 * The entry day and the exit day both count as days of stay.
 */
export const MAX_DAYS = 90;
export const WINDOW_DAYS = 180;

export interface Stay {
  entry: string;
  exit: string;
}

export interface StayInput {
  /** Past or booked stays in the Schengen area. */
  stays: Stay[];
  /** Day to count the 180-day window back from. Defaults to today (UTC). */
  on?: string;
  /** Optional planned entry date: the tool works out the longest stay allowed from that day. */
  planned_entry?: string;
}

export interface StayResult {
  on: string;
  window_start: string;
  days_used: number;
  days_remaining: number;
  over_limit: boolean;
  first_overstay_date: string | null;
  next_day_available: string | null;
  planned?: { entry: string; max_days: number; latest_exit: string | null };
  notes: string[];
}

/** Every day covered by the stays, entry and exit days included. */
function stayDays(stays: Stay[]): Set<DayNumber> {
  const days = new Set<DayNumber>();
  for (const stay of stays) {
    const entry = parseDate(stay.entry);
    const exit = parseDate(stay.exit);
    if (exit < entry) throw new Error(`Stay ${stay.entry} to ${stay.exit} ends before it starts.`);
    for (let day = entry; day <= exit; day++) days.add(day);
  }
  return days;
}

/** Days of stay inside the 180-day window that ends on `day` (the window includes `day`). */
function daysUsedOn(days: ReadonlySet<DayNumber>, day: DayNumber): number {
  let used = 0;
  for (let d = day - WINDOW_DAYS + 1; d <= day; d++) if (days.has(d)) used++;
  return used;
}

function firstOverstay(days: ReadonlySet<DayNumber>): DayNumber | null {
  for (const day of [...days].sort((a, b) => a - b)) if (daysUsedOn(days, day) > MAX_DAYS) return day;
  return null;
}

/** Earliest day from `from` on when a person could be present without passing 90 days. Searches one window ahead. */
function nextAvailableDay(days: ReadonlySet<DayNumber>, from: DayNumber): DayNumber | null {
  for (let day = from; day < from + WINDOW_DAYS; day++) {
    const withToday = new Set(days).add(day);
    if (daysUsedOn(withToday, day) <= MAX_DAYS) return day;
  }
  return null;
}

/** Longest run of days starting on `entry` that keeps every day of that run within 90 of 180. */
function longestPlannedStay(days: ReadonlySet<DayNumber>, entry: DayNumber): number {
  const trial = new Set(days);
  let length = 0;
  for (let day = entry; day < entry + WINDOW_DAYS; day++) {
    trial.add(day);
    if (daysUsedOn(trial, day) > MAX_DAYS) break;
    length++;
  }
  return length;
}

export function calculateStay(input: StayInput, today: DayNumber = todayUtc()): StayResult {
  const days = stayDays(input.stays);
  const on = input.on ? parseDate(input.on) : today;
  const used = daysUsedOn(days, on);
  const overstay = firstOverstay(days);

  const result: StayResult = {
    on: formatDate(on),
    window_start: formatDate(on - WINDOW_DAYS + 1),
    days_used: used,
    days_remaining: Math.max(0, MAX_DAYS - used),
    over_limit: used > MAX_DAYS,
    first_overstay_date: overstay === null ? null : formatDate(overstay),
    next_day_available: null,
    notes: [
      "Entry day and exit day each count as a full day.",
      "Counts Schengen-area days only. Stays in Ireland, Cyprus, Bulgaria and Romania follow their own rules and are not counted here.",
      "Indicative. A border officer's count is the one that applies.",
    ],
  };

  const next = nextAvailableDay(days, on);
  result.next_day_available = next === null ? null : formatDate(next);

  if (input.planned_entry) {
    const entry = parseDate(input.planned_entry);
    const maxDays = longestPlannedStay(days, entry);
    result.planned = {
      entry: formatDate(entry),
      max_days: maxDays,
      latest_exit: maxDays === 0 ? null : formatDate(entry + maxDays - 1),
    };
  }
  return result;
}
