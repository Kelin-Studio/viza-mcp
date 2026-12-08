import assert from "node:assert/strict";
import { test } from "node:test";
import { parseDate } from "../src/dates.ts";
import { calculateStay } from "../src/tools/stay-calculator.ts";

const today = parseDate("2026-12-08");

test("a full 90-day stay uses 90 days and leaves none", () => {
  const result = calculateStay({ stays: [{ entry: "2026-01-01", exit: "2026-03-31" }], on: "2026-03-31" }, today);
  assert.equal(result.days_used, 90);
  assert.equal(result.days_remaining, 0);
  assert.equal(result.over_limit, false);
  assert.equal(result.first_overstay_date, null);
});

test("entry day and exit day both count", () => {
  const result = calculateStay({ stays: [{ entry: "2026-05-01", exit: "2026-05-01" }], on: "2026-05-01" }, today);
  assert.equal(result.days_used, 1);
});

test("days drop out of the rolling window after 180 days", () => {
  const result = calculateStay({ stays: [{ entry: "2025-01-01", exit: "2025-03-31" }], on: "2025-06-30" }, today);
  assert.equal(result.window_start, "2025-01-02");
  assert.equal(result.days_used, 89);
  assert.equal(result.days_remaining, 1);
});

test("next day available is when the oldest day leaves the window", () => {
  const result = calculateStay({ stays: [{ entry: "2026-01-01", exit: "2026-03-31" }], on: "2026-04-01" }, today);
  assert.equal(result.next_day_available, "2026-06-30");
});

test("next day available is today when days are left", () => {
  const result = calculateStay({ stays: [{ entry: "2026-01-01", exit: "2026-01-10" }], on: "2026-02-01" }, today);
  assert.equal(result.next_day_available, "2026-02-01");
});

test("planned entry gets the longest stay that stays inside the rule", () => {
  const result = calculateStay(
    { stays: [{ entry: "2026-01-01", exit: "2026-02-14" }], on: "2026-02-20", planned_entry: "2026-03-01" },
    today,
  );
  assert.deepEqual(result.planned, { entry: "2026-03-01", max_days: 45, latest_exit: "2026-04-14" });
});

test("planned entry with no days available returns zero and no exit date", () => {
  const result = calculateStay(
    { stays: [{ entry: "2026-01-01", exit: "2026-03-31" }], on: "2026-04-01", planned_entry: "2026-04-10" },
    today,
  );
  assert.deepEqual(result.planned, { entry: "2026-04-10", max_days: 0, latest_exit: null });
});

test("an overstay is reported with its first day", () => {
  const result = calculateStay({ stays: [{ entry: "2026-01-01", exit: "2026-04-10" }], on: "2026-04-10" }, today);
  assert.equal(result.over_limit, true);
  assert.equal(result.days_remaining, 0);
  assert.equal(result.first_overstay_date, "2026-04-01");
});

test("overlapping stays are counted once", () => {
  const result = calculateStay(
    {
      stays: [
        { entry: "2026-02-01", exit: "2026-02-10" },
        { entry: "2026-02-05", exit: "2026-02-15" },
      ],
      on: "2026-02-28",
    },
    today,
  );
  assert.equal(result.days_used, 15);
});

test("on defaults to today", () => {
  const result = calculateStay({ stays: [] }, today);
  assert.equal(result.on, "2026-12-08");
  assert.equal(result.days_used, 0);
  assert.equal(result.days_remaining, 90);
});

test("bad input gives a readable error", () => {
  assert.throws(() => calculateStay({ stays: [{ entry: "2026-02-30", exit: "2026-03-01" }] }, today), /not a real calendar date/);
  assert.throws(() => calculateStay({ stays: [{ entry: "15/03/2026", exit: "2026-03-20" }] }, today), /YYYY-MM-DD/);
  assert.throws(() => calculateStay({ stays: [{ entry: "2026-03-10", exit: "2026-03-01" }] }, today), /ends before it starts/);
});
