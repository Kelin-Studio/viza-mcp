import assert from "node:assert/strict";
import { test } from "node:test";
import { addMonths, formatDate, parseDate } from "../src/dates.ts";
import { checkPassport, listDestinations } from "../src/tools/passport-validity.ts";

test("six months are counted from arrival, to the day", () => {
  const short = checkPassport({ destination: "thailand", arrival: "2026-03-01", expiry: "2026-08-31" });
  assert.equal(short.ok, false);
  assert.equal(short.must_be_valid_until, "2026-09-01");
  assert.equal(short.days_spare, -1);

  const exact = checkPassport({ destination: "thailand", arrival: "2026-03-01", expiry: "2026-09-01" });
  assert.equal(exact.ok, true);
  assert.equal(exact.days_spare, 0);
});

test("month arithmetic clamps to the last day of a short month", () => {
  assert.equal(formatDate(addMonths(parseDate("2026-08-31"), 6)), "2027-02-28");
  assert.equal(formatDate(addMonths(parseDate("2027-08-31"), 6)), "2028-02-29");
});

test("Schengen counts three months from departure, not arrival", () => {
  const input = { destination: "schengen", arrival: "2026-06-01", departure: "2026-06-15", issued: "2020-01-01" };
  assert.equal(checkPassport({ ...input, expiry: "2026-09-15" }).ok, true);
  assert.equal(checkPassport({ ...input, expiry: "2026-09-14" }).ok, false);
});

test("Schengen needs a passport issued in the last 10 years", () => {
  const base = { destination: "schengen", arrival: "2026-06-01", expiry: "2030-01-01" };
  assert.equal(checkPassport({ ...base, issued: "2016-06-02" }).ok, true);
  const old = checkPassport({ ...base, issued: "2015-06-14" });
  assert.equal(old.ok, false);
  assert.match(old.problems[0] ?? "", /more than 10 years/);
  const missing = checkPassport(base);
  assert.equal(missing.ok, false);
  assert.match(missing.problems[0] ?? "", /issue date/);
});

test("stay-only rules just need the passport to cover the trip", () => {
  const input = { destination: "japan", arrival: "2026-03-01", departure: "2026-03-10" };
  assert.equal(checkPassport({ ...input, expiry: "2026-03-10" }).ok, true);
  const short = checkPassport({ ...input, expiry: "2026-03-09" });
  assert.equal(short.ok, false);
  assert.match(short.problems[0] ?? "", /before the stay ends/);
});

test("a custom rule works for destinations that are not built in", () => {
  const result = checkPassport({ required_months: 3, count_from: "departure", arrival: "2026-03-01", departure: "2026-03-31", expiry: "2026-06-30" });
  assert.equal(result.ok, true);
  assert.equal(result.confirm_with, null);
});

test("destination names match by id or name, in any case", () => {
  assert.equal(checkPassport({ destination: "Singapore", arrival: "2026-03-01", expiry: "2027-01-01" }).destination, "Singapore");
  assert.equal(checkPassport({ destination: "UNITED KINGDOM", arrival: "2026-03-01", expiry: "2027-01-01" }).destination, "United Kingdom");
});

test("unknown destination and missing rule give readable errors", () => {
  assert.throws(() => checkPassport({ destination: "atlantis", arrival: "2026-03-01", expiry: "2027-01-01" }), /No built-in rule/);
  assert.throws(() => checkPassport({ arrival: "2026-03-01", expiry: "2027-01-01" }), /destination or required_months/);
  assert.throws(() => checkPassport({ destination: "japan", arrival: "2026-03-10", departure: "2026-03-01", expiry: "2027-01-01" }), /before arrival/);
});

test("every built-in destination has an authority to confirm with", () => {
  for (const { id } of listDestinations()) {
    const result = checkPassport({ destination: id, arrival: "2026-03-01", expiry: "2040-01-01", issued: "2026-01-01" });
    assert.match(result.confirm_with ?? "", /https:\/\//, id);
  }
});
