import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import Chart from 'chart.js/auto';
import type { ChartType } from 'chart.js';

export interface ChartSet { label: string; data: number[]; colors?: string[] | string; }

/** Thin wrapper around Chart.js (bar / doughnut / line). */
@Component({
  selector: 'app-chart',
  standalone: true,
  template: `<div class="chart-box"><canvas #cv></canvas></div>`
})
export class ChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() type: ChartType = 'bar';
  @Input() labels: string[] = [];
  @Input() datasets: ChartSet[] = [];
  @ViewChild('cv') cv!: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;
  private palette = ['#0a2540', '#2f6fb5', '#8fb4e3', '#f0a500', '#198754', '#dc3545'];

  ngAfterViewInit() { this.render(); }
  ngOnChanges() { if (this.chart) this.render(); }
  ngOnDestroy() { this.chart?.destroy(); }

  private render() {
    this.chart?.destroy();
    const circular = this.type === 'doughnut' || this.type === 'pie';
    const options = {
      responsive: true,
      maintainAspectRatio: false,
      cutout: circular ? '65%' : undefined,
      plugins: { legend: { display: circular || this.datasets.length > 1, position: 'bottom' } },
      scales: circular ? {} : { y: { beginAtZero: true, grid: { color: '#eef2f8' } }, x: { grid: { display: false } } }
    };
    this.chart = new Chart(this.cv.nativeElement, {
      type: this.type,
      data: {
        labels: this.labels,
        datasets: this.datasets.map((d, i) => ({
          label: d.label,
          data: d.data,
          backgroundColor: d.colors ?? (circular ? this.palette : this.palette[i % this.palette.length]),
          borderColor: circular ? '#fff' : undefined,
          borderRadius: circular ? 0 : 6
        }))
      },
      options: options as any
    });
  }
}
