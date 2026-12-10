import {AfterViewInit, ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy, Output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {TranslateModule, TranslateService} from '@ngx-translate/core';

export interface TrendSeries {
  label: string;
  color: string;
  values: {date: number | string; count: number}[];
}

export function combineTrendSeries(series: TrendSeries[]): {date: number; counts: number[]}[] {
  const days = new Map<number, number[]>();
  series.forEach((entry, index) => entry.values.forEach(value => {
    const date = new Date(value.date);
    const count = Number(value.count);
    if (!Number.isFinite(date.getTime()) || !Number.isFinite(count)) return;
    date.setHours(0, 0, 0, 0);
    const key = date.getTime();
    const counts = days.get(key) || series.map(() => 0);
    counts[index] += count;
    days.set(key, counts);
  }));
  return Array.from(days, ([date, counts]) => ({date, counts})).sort((a, b) => a.date - b.date);
}

@Component({
  selector: 'app-trend-chart',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './trend-chart.component.html',
  styleUrls: ['./trend-chart.component.css']
})
export class TrendChartComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() title = '';
  @Input() series: TrendSeries[] = [];
  @Input() loading = true;
  @Input() failed = false;
  @Output() retry = new EventEmitter<void>();
  points: {date: number; counts: number[]}[] = [];
  paths: string[] = [];
  ticks: number[] = [];
  selected = 0;
  maximum = 1;
  width = 640;
  private resizeObserver?: ResizeObserver;

  constructor(private translate: TranslateService, private element: ElementRef<HTMLElement>, private changeDetector: ChangeDetectorRef) {}

  ngAfterViewInit() {
    this.resizeObserver = new ResizeObserver(entries => {
      this.width = Math.max(200, entries[0].contentRect.width);
      this.updatePaths();
      this.changeDetector.markForCheck();
    });
    this.resizeObserver.observe(this.element.nativeElement.querySelector('section'));
  }

  ngOnDestroy() { this.resizeObserver?.disconnect(); }

  ngOnChanges() {
    this.points = combineTrendSeries(this.series);
    this.selected = Math.max(0, this.points.length - 1);
    const maximum = this.points.reduce((max, point) => Math.max(max, ...point.counts), 0);
    const step = Math.max(1, Math.ceil(maximum / 4));
    this.maximum = step * 4;
    this.ticks = [0, step, step * 2, step * 3, this.maximum];
    this.updatePaths();
  }

  private updatePaths() {
    this.paths = this.series.map((_, seriesIndex) => this.points.map((point, index) =>
      `${index ? 'L' : 'M'}${this.x(index)},${this.y(point.counts[seriesIndex])}`).join(' '));
  }

  x(index: number): number {
    if (this.points.length < 2) return (60 + this.width - 20) / 2;
    const first = this.points[0].date;
    const last = this.points[this.points.length - 1].date;
    return 60 + (this.points[index].date - first) / (last - first) * (this.width - 80);
  }

  y(value: number): number { return 216 - value / this.maximum * 186; }

  dateLabel(date: number, includeYear = true): string {
    return new Intl.DateTimeFormat(this.translate.getDefaultLang() || 'es', {day: '2-digit', month: 'short', year: includeYear ? 'numeric' : undefined}).format(date);
  }

  countLabel(value: number): string { return value.toLocaleString(this.translate.getDefaultLang() || 'es'); }

  inspect(event: PointerEvent) {
    const bounds = (event.currentTarget as SVGElement).getBoundingClientRect();
    const position = (event.clientX - bounds.left) / bounds.width * this.width;
    this.selected = this.points.reduce((nearest, _, index) =>
      Math.abs(this.x(index) - position) < Math.abs(this.x(nearest) - position) ? index : nearest, 0);
  }
}
