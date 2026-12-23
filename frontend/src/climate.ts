export interface Summary {
  location: string;
  observations: number;
  start: string;
  end: string;
  meanHigh: number;
  hotDays: number;
  rainfall: number;
  dryDays: number;
  sources: string[];
}
export const header = "location,date,tmax_c,precipitation_mm,source";
export const sample =
  header +
  "\n" +
  [
    ["Demo Coast", "2026-07-01", 24, 2],
    ["Demo Coast", "2026-07-02", 25, 0],
    ["Demo Coast", "2026-07-03", 27, 5],
    ["Demo Coast", "2026-07-04", 23, 8],
    ["Demo Coast", "2026-07-05", 26, 0],
    ["Demo Coast", "2026-07-06", 28, 0],
    ["Demo Inland", "2026-07-01", 31, 0],
    ["Demo Inland", "2026-07-02", 33, 0],
    ["Demo Inland", "2026-07-03", 29, 1],
    ["Demo Inland", "2026-07-04", 34, 0],
    ["Demo Inland", "2026-07-05", 35, 0],
    ["Demo Inland", "2026-07-06", 30, 3],
  ]
    .map((r) => r.join(",") + ",Synthetic example")
    .join("\n");
type Observation = { date: string; high: number; rain: number; source: string };
export function summarize(csv: string): Summary[] {
  if (new TextEncoder().encode(csv).length > 1_000_000)
    throw Error("CSV exceeds 1 MB.");
  const lines = csv.replace(/\r\n/g, "\n").split("\n");
  if (lines[0].trim() !== header) throw Error("Expected header: " + header);
  const groups = new Map<string, Observation[]>(),
    seen = new Set<string>();
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const fail = (message: string): never => {
      throw Error("Line " + (i + 1) + ": " + message);
    };
    const fields = lines[i].split(",").map((s) => s.trim());
    if (fields.length !== 5)
      fail("Exactly five comma-separated columns are required.");
    const [location, date, t, r, source] = fields;
    if (!location || !source || location.length > 150 || source.length > 150)
      fail("Location and source must contain 1–150 characters.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date))
      fail("Use an ISO date (YYYY-MM-DD).");
    const parsed = new Date(date + "T00:00:00Z");
    if (
      !Number.isFinite(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== date
    )
      fail("Invalid calendar date.");
    const numeric = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
    if (!numeric.test(t) || !numeric.test(r))
      fail("Temperature and precipitation must be numbers.");
    const high = Number(t),
      rain = Number(r);
    if (
      !Number.isFinite(high) ||
      high < -100 ||
      high > 70 ||
      !Number.isFinite(rain) ||
      rain < 0 ||
      rain > 3000
    )
      fail("Temperature or precipitation outside supported range.");
    const key = JSON.stringify([location, date]);
    if (seen.has(key)) fail("Duplicate location/date.");
    seen.add(key);
    if (seen.size > 10000) fail("At most 10,000 observations.");
    const rows = groups.get(location) ?? [];
    rows.push({ date, high, rain, source });
    groups.set(location, rows);
  }
  if (!seen.size) throw Error("At least one observation is required.");
  return [...groups.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([location, rows]) => {
      rows.sort((a, b) => a.date.localeCompare(b.date));
      const n = rows.length;
      return {
        location,
        observations: n,
        start: rows[0].date,
        end: rows[n - 1].date,
        meanHigh: rows.reduce((s, r) => s + r.high, 0) / n,
        hotDays: rows.filter((r) => r.high >= 30).length,
        rainfall: rows.reduce((s, r) => s + r.rain, 0),
        dryDays: rows.filter((r) => r.rain < 1).length,
        sources: [...new Set(rows.map((r) => r.source))].sort(),
      };
    });
}
