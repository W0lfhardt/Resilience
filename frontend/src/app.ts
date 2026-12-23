import { ChangeDetectorRef, Component, inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { sample, type Summary } from "./climate";
import { ClimateApi } from "./climate-api";
import { summaryCsv } from "./csv-export";
import { ResultsComponent } from "./results.component";
@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, FormsModule, ResultsComponent],
  templateUrl: "./app.html",
})
export class App implements OnInit {
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly api = inject(ClimateApi);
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
  /** Validate limits before transferring data; the API independently enforces the same limit. */
  async analyze() {
    if (this.busy) return;
    this.busy = true;
    this.error = "";
    this.results = [];
    try {
      if (new TextEncoder().encode(this.csv).length > 1_000_000)
        throw Error("CSV exceeds 1 MB.");
      this.results = await this.api.compare(this.csv, this.demo);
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
    const content = summaryCsv(this.results);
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
