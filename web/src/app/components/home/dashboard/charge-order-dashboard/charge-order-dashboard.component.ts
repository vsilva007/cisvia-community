import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {forkJoin, finalize} from 'rxjs';
import {DashboardService} from '../../../../services/dashboard.service';
import {TrendSeries} from '../trend-chart/trend-chart.component';

@Component({
  standalone: false,
  selector: 'app-charge-order-dashboard',
  templateUrl: './charge-order-dashboard.component.html',
  styleUrls: ['./charge-order-dashboard.component.css']
})
export class ChargeOrderDashboardComponent implements OnInit {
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
      this.dashboardService.get(DashboardService.CHARGE_ORDERS_CREATED),
      this.dashboardService.get(DashboardService.CHARGE_ORDERS_COMPLETED)
    ]).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading = false)
    ).subscribe({
      next: data => this.series = [
        {label: 'CREATED', color: '#527da3', values: data[0]},
        {label: 'COMPLETED', color: '#087f75', values: data[1]}
      ],
      error: () => this.failed = true
    });
  }
}
