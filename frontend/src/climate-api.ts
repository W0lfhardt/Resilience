import { Injectable } from "@angular/core";
import { summarize, type Summary } from "./climate";

/** Use local deterministic data processing in the public demo, otherwise the same-origin Java API. */
@Injectable({ providedIn: "root" })
export class ClimateApi {
  async compare(csv: string, demo: boolean): Promise<Summary[]> {
    if (demo) return summarize(csv);
    const response = await fetch("/api/compare", {
      method: "POST",
      headers: { "Content-Type": "text/csv" },
      body: csv,
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(
        data.error || "Analysis failed (" + response.status + ").",
      );
    return data as Summary[];
  }
}
