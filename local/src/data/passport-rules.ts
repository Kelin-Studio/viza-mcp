/**
 * Passport validity rules per destination. Written from the destination authority's published entry rules.
 * Rules change without notice: the tool always tells the traveller to confirm with the authority.
 *
 * `basis` says which date the months count from:
 *   - "departure": the planned day of leaving the destination
 *   - "arrival": the day of entering it
 *   - "stay": no extra months, the passport only has to cover the stay
 */
export type ValidityBasis = "arrival" | "departure" | "stay";

export interface PassportRule {
  id: string;
  name: string;
  basis: ValidityBasis;
  months: number;
  /** The passport must have been issued within this many years before arrival. */
  max_age_years?: number;
  authority: string;
  authority_url: string;
  note?: string;
}

export const PASSPORT_RULES: readonly PassportRule[] = [
  {
    id: "schengen",
    name: "Schengen area",
    basis: "departure",
    months: 3,
    max_age_years: 10,
    authority: "European Commission, Migration and Home Affairs",
    authority_url: "https://home-affairs.ec.europa.eu/",
    note: "Schengen Borders Code Article 6: valid at least 3 months after the planned departure, issued in the last 10 years.",
  },
  { id: "thailand", name: "Thailand", basis: "arrival", months: 6, authority: "Thai Immigration Bureau", authority_url: "https://www.immigration.go.th/" },
  { id: "singapore", name: "Singapore", basis: "arrival", months: 6, authority: "Immigration & Checkpoints Authority", authority_url: "https://www.ica.gov.sg/" },
  { id: "malaysia", name: "Malaysia", basis: "arrival", months: 6, authority: "Immigration Department of Malaysia", authority_url: "https://www.imi.gov.my/" },
  { id: "indonesia", name: "Indonesia", basis: "arrival", months: 6, authority: "Directorate General of Immigration", authority_url: "https://www.imigrasi.go.id/" },
  { id: "vietnam", name: "Vietnam", basis: "arrival", months: 6, authority: "Vietnam Immigration Department", authority_url: "https://xuatnhapcanh.gov.vn/" },
  { id: "philippines", name: "Philippines", basis: "departure", months: 6, authority: "Bureau of Immigration", authority_url: "https://immigration.gov.ph/" },
  { id: "china", name: "China (mainland)", basis: "arrival", months: 6, authority: "National Immigration Administration", authority_url: "https://www.nia.gov.cn/" },
  { id: "india", name: "India", basis: "arrival", months: 6, authority: "Bureau of Immigration India", authority_url: "https://boi.gov.in/" },
  { id: "japan", name: "Japan", basis: "stay", months: 0, authority: "Immigration Services Agency of Japan", authority_url: "https://www.moj.go.jp/isa/" },
  { id: "united-kingdom", name: "United Kingdom", basis: "stay", months: 0, authority: "UK Government", authority_url: "https://www.gov.uk/check-uk-visa" },
];

export function findRule(id: string): PassportRule | undefined {
  const key = id.trim().toLowerCase();
  return PASSPORT_RULES.find((rule) => rule.id === key || rule.name.toLowerCase() === key);
}
