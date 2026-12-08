/**
 * Passport and visa photo specifications that a script can check from file facts alone
 * (size in millimetres, pixels, background colour). Face position and expression are not checked.
 * Written from each authority's published photo guidance.
 */
export interface PhotoSpec {
  id: string;
  name: string;
  /** Printed size in millimetres. */
  width_mm: number;
  height_mm: number;
  /** Digital size limits in pixels, when the authority sets them. */
  min_px?: { width: number; height: number };
  max_px?: { width: number; height: number };
  /** Largest file size in kilobytes, when the authority sets one. */
  max_file_kb?: number;
  /** How far the pixel shape may differ from the printed shape, as a fraction. Defaults to 0.01. */
  aspect_tolerance?: number;
  background: "white" | "light";
  authority: string;
  authority_url: string;
}

export const PHOTO_SPECS: readonly PhotoSpec[] = [
  {
    id: "us-passport-visa",
    name: "United States passport and visa",
    width_mm: 51,
    height_mm: 51,
    min_px: { width: 600, height: 600 },
    max_px: { width: 1200, height: 1200 },
    max_file_kb: 240,
    background: "white",
    authority: "US Department of State",
    authority_url: "https://travel.state.gov/",
  },
  {
    id: "schengen-visa",
    name: "Schengen visa",
    width_mm: 35,
    height_mm: 45,
    background: "light",
    authority: "European Commission, Migration and Home Affairs",
    authority_url: "https://home-affairs.ec.europa.eu/",
  },
  {
    id: "uk-passport",
    name: "United Kingdom passport (digital)",
    width_mm: 35,
    height_mm: 45,
    min_px: { width: 600, height: 750 },
    max_file_kb: 10240,
    // The digital minimum (600x750) is a little squarer than the 35x45 mm print.
    aspect_tolerance: 0.03,
    background: "light",
    authority: "HM Passport Office",
    authority_url: "https://www.gov.uk/photo-requirements-for-passports",
  },
  {
    id: "china-visa",
    name: "China visa",
    width_mm: 33,
    height_mm: 48,
    background: "white",
    authority: "Chinese Visa Application Service Center",
    authority_url: "https://www.visaforchina.cn/",
  },
  {
    id: "india-evisa",
    name: "India e-Visa",
    width_mm: 51,
    height_mm: 51,
    min_px: { width: 350, height: 350 },
    max_px: { width: 1000, height: 1000 },
    max_file_kb: 1024,
    background: "white",
    authority: "Indian Visa Online",
    authority_url: "https://indianvisaonline.gov.in/",
  },
  {
    id: "japan-visa",
    name: "Japan visa",
    width_mm: 45,
    height_mm: 45,
    background: "white",
    authority: "Ministry of Foreign Affairs of Japan",
    authority_url: "https://www.mofa.go.jp/",
  },
];

export function findSpec(id: string): PhotoSpec | undefined {
  const key = id.trim().toLowerCase();
  return PHOTO_SPECS.find((spec) => spec.id === key || spec.name.toLowerCase() === key);
}
