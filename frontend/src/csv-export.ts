import type { Summary } from "./climate";
/** Quote CSV fields and neutralize spreadsheet formula prefixes on exported text. */
export function summaryCsv(results: Summary[]): string {
  const safe = (v: string | number) => {
    let s = String(v);
    if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  return [
    "location,observations,start,end,mean_high_c,hot_days,total_rain_mm,dry_days,sources",
    ...results.map((r) =>
      [
        r.location,
        r.observations,
        r.start,
        r.end,
        r.meanHigh.toFixed(2),
        r.hotDays,
        r.rainfall.toFixed(2),
        r.dryDays,
        r.sources.join("; "),
      ]
        .map(safe)
        .join(","),
    ),
  ].join("\n");
}
