import { addMonths, addYears, formatDate, parseDate } from "../dates.ts";
import { findRule, PASSPORT_RULES, type PassportRule } from "../data/passport-rules.ts";

export interface PassportInput {
  /** Passport expiry date, YYYY-MM-DD. */
  expiry: string;
  /** Day of entering the destination. */
  arrival: string;
  /** Day of leaving the destination. Needed for rules counted from departure. Defaults to arrival. */
  departure?: string;
  /** Passport issue date. Needed for the Schengen "issued in the last 10 years" rule. */
  issued?: string;
  /** A destination from the built-in list (see `listDestinations`). */
  destination?: string;
  /** Use instead of `destination`: months of validity required, counted from `count_from`. */
  required_months?: number;
  count_from?: "arrival" | "departure";
}

export interface PassportResult {
  ok: boolean;
  destination: string;
  rule: string;
  must_be_valid_until: string;
  passport_expires: string;
  days_spare: number;
  problems: string[];
  confirm_with: string | null;
  notes: string[];
}

export function listDestinations(): { id: string; name: string }[] {
  return PASSPORT_RULES.map(({ id, name }) => ({ id, name }));
}

function describeRule(rule: PassportRule): string {
  if (rule.basis === "stay") return "Passport must be valid for the whole stay.";
  const from = rule.basis === "departure" ? "the planned departure" : "arrival";
  const age = rule.max_age_years ? ` and issued in the last ${rule.max_age_years} years` : "";
  return `Passport must be valid for ${rule.months} months after ${from}${age}.`;
}

/** Build the rule to apply, either from the built-in table or from the caller's own months. */
function resolveRule(input: PassportInput): PassportRule {
  if (input.destination) {
    const rule = findRule(input.destination);
    if (!rule) {
      const known = PASSPORT_RULES.map((r) => r.id).join(", ");
      throw new Error(`No built-in rule for "${input.destination}". Known: ${known}. Or pass required_months.`);
    }
    return rule;
  }
  if (input.required_months === undefined) throw new Error("Give either destination or required_months.");
  return {
    id: "custom",
    name: "Custom rule",
    basis: input.count_from ?? "arrival",
    months: input.required_months,
    authority: "",
    authority_url: "",
  };
}

export function checkPassport(input: PassportInput): PassportResult {
  const rule = resolveRule(input);
  const expiry = parseDate(input.expiry);
  const arrival = parseDate(input.arrival);
  const departure = input.departure ? parseDate(input.departure) : arrival;
  if (departure < arrival) throw new Error("Departure is before arrival.");

  const anchor = rule.basis === "arrival" ? arrival : departure;
  const mustBeValidUntil = addMonths(anchor, rule.months);
  const problems: string[] = [];

  if (expiry < mustBeValidUntil) {
    problems.push(
      rule.months === 0
        ? `The passport expires on ${formatDate(expiry)}, before the stay ends on ${formatDate(departure)}.`
        : `The passport expires on ${formatDate(expiry)}. It must be valid until ${formatDate(mustBeValidUntil)}.`,
    );
  }

  if (rule.max_age_years) {
    if (!input.issued) {
      problems.push(`Give the issue date: this destination needs a passport issued in the last ${rule.max_age_years} years.`);
    } else if (parseDate(input.issued) <= addYears(arrival, -rule.max_age_years)) {
      problems.push(`The passport was issued on ${input.issued}, more than ${rule.max_age_years} years before arrival.`);
    }
  }

  return {
    ok: problems.length === 0,
    destination: rule.name,
    rule: describeRule(rule),
    must_be_valid_until: formatDate(mustBeValidUntil),
    passport_expires: formatDate(expiry),
    days_spare: expiry - mustBeValidUntil,
    problems,
    confirm_with: rule.authority ? `${rule.authority}, ${rule.authority_url}` : null,
    notes: [
      "Indicative. Entry rules change: confirm with the authority above before you travel.",
      "Airlines can ask for more validity than the destination does.",
    ],
  };
}
