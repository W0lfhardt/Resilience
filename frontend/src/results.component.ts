import {
  Component,
  EventEmitter,
  Input,
  Output,
  HostBinding,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import type { Summary } from "./climate";

/** Presents comparable indicators. Unequal observation periods are explicitly flagged. */
@Component({
  selector: "resilience-results",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./results.component.html",
})
export class ResultsComponent {
  @HostBinding("class") readonly cssClass = "results";
  @HostBinding("attr.aria-label") readonly label = "Comparison results";
  @Input({ required: true }) results: Summary[] = [];
  @Input({ required: true }) error = "";
  @Input({ required: true }) sampleData = false;
  @Output() exportCsv = new EventEmitter<void>();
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
}
