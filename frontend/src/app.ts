import { ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { summarize, sample, type Summary } from "./climate";
@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./app.html",
})
export class App implements OnInit {
  private readonly changeDetector = inject(ChangeDetectorRef);
  demo =
    location.hostname.endsWith(".github.io") ||
    new URLSearchParams(location.search).get("demo") === "1";
  csv = sample;
  results: Summary[] = [];
  error = "";
  busy = false;
  sampleData = true;
  filename = "Synthetic sample";
  ngOnInit() {
    void this.analyze();
  }
  get observations() {
    return this.results.reduce((n, r) => n + r.observations, 0);
  }
  get maxRain() {
    return Math.max(1, ...this.results.map((r) => r.rainfall));
  }
  get periodsDiffer() {
    return (
      this.results.length > 1 &&
      this.results.some(
        (r) =>
          r.start !== this.results[0].start ||
          r.end !== this.results[0].end ||
          r.observations !== this.results[0].observations,
      )
    );
  }
  async analyze() {
    if (this.busy) return;
    this.busy = true;
    this.error = "";
    this.results = [];
    try {
      if (new TextEncoder().encode(this.csv).length > 1_000_000)
        throw Error("CSV exceeds 1 MB.");
      if (this.demo) this.results = summarize(this.csv);
      else {
        const response = await fetch("/api/compare", {
          method: "POST",
          headers: { "Content-Type": "text/csv" },
          body: this.csv,
        });
        const data = await response.json();
        if (!response.ok)
          throw Error(
            data.error || "Analysis failed (" + response.status + ").",
          );
        this.results = data;
      }
    } catch (e) {
      this.error = e instanceof Error ? e.message : "Unable to analyze CSV.";
    } finally {
      this.busy = false;
      this.changeDetector.markForCheck();
    }
  }
  reset() {
    this.csv = sample;
    this.sampleData = true;
    this.filename = "Synthetic sample";
    void this.analyze();
  }
  changed() {
    this.sampleData = this.csv === sample;
    this.filename = this.sampleData ? "Synthetic sample" : "Edited CSV";
    this.results = [];
    this.error = "";
  }
  async load(e: Event) {
    const target = e.target as HTMLInputElement;
    const file = target.files?.[0];
    target.value = "";
    if (!file || this.busy) return;
    this.results = [];
    this.error = "";
    if (file.size > 1_000_000) {
      this.error = "CSV exceeds 1 MB.";
      return;
    }
    this.busy = true;
    try {
      this.csv = await file.text();
      this.sampleData = this.csv === sample;
      this.filename = file.name;
      this.busy = false;
      await this.analyze();
    } catch {
      this.error = "Unable to read CSV.";
    } finally {
      this.busy = false;
      this.changeDetector.markForCheck();
    }
  }
  download() {
    const safe = (v: string | number) => {
      let s = String(v);
      if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    };
    const content = [
      "location,observations,start,end,mean_high_c,hot_days,total_rain_mm,dry_days,sources",
      ...this.results.map((r) =>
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
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "resilience-summary.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
