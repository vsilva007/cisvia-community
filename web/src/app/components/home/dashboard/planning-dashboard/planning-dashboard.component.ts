import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {forkJoin, finalize} from 'rxjs';
import {DashboardService} from '../../../../services/dashboard.service';
import {TrendSeries} from '../trend-chart/trend-chart.component';

@Component({
  standalone: false,
  selector: 'app-planning-dashboard',
  templateUrl: './planning-dashboard.component.html',
  styleUrls: ['./planning-dashboard.component.css']
})
export class PlanningDashboardComponent implements OnInit {
  loading = true;
  failed = false;
  series: TrendSeries[] = [];
  private destroyRef = inject(DestroyRef);

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.failed = false;
    forkJoin([
      this.dashboardService.get(DashboardService.PLANNINGS_CREATED),
      this.dashboardService.get(DashboardService.PLANNINGS_COMPLETED),
      this.dashboardService.get(DashboardService.PLANNINGS_INCIDENCE)
    ]).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading = false)
    ).subscribe({
      next: data => this.series = [
        {label: 'CREATED', color: '#527da3', values: data[0]},
        {label: 'COMPLETED', color: '#087f75', values: data[1]},
        {label: 'INCIDENCES', color: '#b45d32', values: data[2]}
      ],
      error: () => this.failed = true
    });
  }
}
