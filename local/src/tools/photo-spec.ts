import { findSpec, PHOTO_SPECS, type PhotoSpec } from "../data/photo-specs.ts";

export interface PhotoInput {
  /** A spec id from `listSpecs`. */
  spec: string;
  width_px: number;
  height_px: number;
  /** Dots per inch, if the file says. */
  dpi?: number;
  file_kb?: number;
  /** Average background colour sampled from the photo edges, red green blue 0 to 255. */
  background_rgb?: [number, number, number];
}

export interface PhotoCheck {
  check: string;
  ok: boolean;
  detail: string;
}

export interface PhotoResult {
  ok: boolean;
  spec: string;
  checks: PhotoCheck[];
  not_checked: string[];
  confirm_with: string;
}

/** Aspect ratios within this fraction count as the same shape, unless the spec says otherwise. */
const DEFAULT_ASPECT_TOLERANCE = 0.01;
/** Lowest red, green and blue each may be for "white", and for a "light" background. */
const WHITE_MIN = 235;
const LIGHT_MIN = 190;

export function listSpecs(): { id: string; name: string }[] {
  return PHOTO_SPECS.map(({ id, name }) => ({ id, name }));
}

function checkAspect(spec: PhotoSpec, width: number, height: number): PhotoCheck {
  const want = spec.width_mm / spec.height_mm;
  const have = width / height;
  const off = Math.abs(have - want) / want;
  return {
    check: "shape",
    ok: off <= (spec.aspect_tolerance ?? DEFAULT_ASPECT_TOLERANCE),
    detail: `Photo is ${width}x${height} px (ratio ${have.toFixed(3)}). ${spec.width_mm}x${spec.height_mm} mm needs ratio ${want.toFixed(3)}.`,
  };
}

function checkPixels(spec: PhotoSpec, width: number, height: number): PhotoCheck | null {
  if (!spec.min_px && !spec.max_px) return null;
  const { min_px: min, max_px: max } = spec;
  const small = min !== undefined && (width < min.width || height < min.height);
  const big = max !== undefined && (width > max.width || height > max.height);
  const range = `${min ? `at least ${min.width}x${min.height}` : ""}${min && max ? ", " : ""}${max ? `at most ${max.width}x${max.height}` : ""}`;
  return { check: "pixels", ok: !small && !big, detail: `${width}x${height} px. Needs ${range}.` };
}

function checkBackground(spec: PhotoSpec, rgb: [number, number, number]): PhotoCheck {
  const floor = spec.background === "white" ? WHITE_MIN : LIGHT_MIN;
  const ok = rgb.every((channel) => channel >= floor);
  return {
    check: "background",
    ok,
    detail: `Background rgb(${rgb.join(", ")}). A ${spec.background} background needs each channel at ${floor} or above.`,
  };
}

export function checkPhoto(input: PhotoInput): PhotoResult {
  const spec = findSpec(input.spec);
  if (!spec) {
    throw new Error(`No photo spec "${input.spec}". Known: ${PHOTO_SPECS.map((s) => s.id).join(", ")}.`);
  }
  if (!(input.width_px > 0 && input.height_px > 0)) throw new Error("width_px and height_px must be above zero.");

  const checks: PhotoCheck[] = [checkAspect(spec, input.width_px, input.height_px)];
  const pixels = checkPixels(spec, input.width_px, input.height_px);
  if (pixels) checks.push(pixels);

  if (input.file_kb !== undefined && spec.max_file_kb !== undefined) {
    checks.push({
      check: "file size",
      ok: input.file_kb <= spec.max_file_kb,
      detail: `${input.file_kb} KB. Limit ${spec.max_file_kb} KB.`,
    });
  }
  if (input.dpi !== undefined) {
    const printed = (input.width_px / input.dpi) * 25.4;
    checks.push({
      check: "print size",
      ok: Math.abs(printed - spec.width_mm) / spec.width_mm <= 0.03,
      detail: `At ${input.dpi} dpi the photo prints ${printed.toFixed(1)} mm wide. Needs ${spec.width_mm} mm.`,
    });
  }
  if (input.background_rgb) checks.push(checkBackground(spec, input.background_rgb));

  return {
    ok: checks.every((c) => c.ok),
    spec: spec.name,
    checks,
    not_checked: ["Face size and position", "Expression, glasses and head covering", "Shadows and print quality"],
    confirm_with: `${spec.authority}, ${spec.authority_url}`,
  };
}
