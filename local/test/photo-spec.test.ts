import assert from "node:assert/strict";
import { test } from "node:test";
import { checkPhoto, listSpecs } from "../src/tools/photo-spec.ts";

const names = (result: ReturnType<typeof checkPhoto>) => result.checks.filter((c) => !c.ok).map((c) => c.check);

test("a 600x600 white US photo passes", () => {
  const result = checkPhoto({ spec: "us-passport-visa", width_px: 600, height_px: 600, file_kb: 120, dpi: 300, background_rgb: [255, 255, 255] });
  assert.equal(result.ok, true, JSON.stringify(result.checks));
});

test("wrong shape is caught", () => {
  assert.deepEqual(names(checkPhoto({ spec: "us-passport-visa", width_px: 600, height_px: 800 })), ["shape"]);
});

test("too few and too many pixels are caught", () => {
  assert.deepEqual(names(checkPhoto({ spec: "us-passport-visa", width_px: 500, height_px: 500 })), ["pixels"]);
  assert.deepEqual(names(checkPhoto({ spec: "us-passport-visa", width_px: 1300, height_px: 1300 })), ["pixels"]);
});

test("file size over the limit is caught", () => {
  assert.deepEqual(names(checkPhoto({ spec: "us-passport-visa", width_px: 600, height_px: 600, file_kb: 300 })), ["file size"]);
});

test("print size follows from pixels and dpi", () => {
  assert.equal(checkPhoto({ spec: "schengen-visa", width_px: 413, height_px: 531, dpi: 300 }).ok, true);
  assert.deepEqual(names(checkPhoto({ spec: "schengen-visa", width_px: 413, height_px: 531, dpi: 600 })), ["print size"]);
});

test("a grey background fails white but passes light", () => {
  const grey: [number, number, number] = [210, 210, 210];
  assert.deepEqual(names(checkPhoto({ spec: "us-passport-visa", width_px: 600, height_px: 600, background_rgb: grey })), ["background"]);
  assert.equal(checkPhoto({ spec: "schengen-visa", width_px: 350, height_px: 450, background_rgb: grey }).ok, true);
});

test("the UK digital minimum passes its own spec", () => {
  assert.equal(checkPhoto({ spec: "uk-passport", width_px: 600, height_px: 750 }).ok, true);
});

test("the result says what it did not check", () => {
  const result = checkPhoto({ spec: "china-visa", width_px: 330, height_px: 480 });
  assert.ok(result.not_checked.some((line) => line.includes("Face")));
  assert.match(result.confirm_with, /https:\/\//);
});

test("unknown spec and bad sizes give readable errors", () => {
  assert.throws(() => checkPhoto({ spec: "mars", width_px: 600, height_px: 600 }), /No photo spec/);
  assert.throws(() => checkPhoto({ spec: "china-visa", width_px: 0, height_px: 480 }), /above zero/);
});

test("every spec id is listed once", () => {
  const ids = listSpecs().map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
});
