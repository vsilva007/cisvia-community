import {NgModule} from '@angular/core';
import {TrendChartComponent} from './dashboard/trend-chart/trend-chart.component';
import {SharedModule} from '../../common/shared.module';
import {OrderDashboardComponent} from './dashboard/order-dashboard/order-dashboard.component';
import {HomeDashboardComponent} from './dashboard/home-dashboard/home-dashboard.component';
import {HomeRoutingModule} from './home.routing';
import {HomeComponent} from './home.component';
import {DashboardService} from '../../services/dashboard.service';
import {ChargeOrderDashboardComponent} from './dashboard/charge-order-dashboard/charge-order-dashboard.component';
import {PlanningDashboardComponent} from './dashboard/planning-dashboard/planning-dashboard.component';
import {OrderDashboardStatusComponent} from './dashboard/order-dashboard-status/order-dashboard-status.component';
import {StatusService} from '../../services/status.service';
import {ChargeOrderDashboardStatusComponent} from './dashboard/charge-order-dashboard-status/charge-order-dashboard-status.component';
import {PlanningDashboardStatusComponent} from './dashboard/planning-dashboard-status/planning-dashboard-status.component';

@NgModule({
  imports: [
    TrendChartComponent,
    SharedModule,
    HomeRoutingModule
  ],
  declarations: [
    HomeComponent,
    HomeDashboardComponent,
    OrderDashboardComponent,
    ChargeOrderDashboardComponent,
    PlanningDashboardComponent,
    OrderDashboardStatusComponent,
    ChargeOrderDashboardStatusComponent,
    PlanningDashboardStatusComponent
  ],
  providers: [
    DashboardService,
    StatusService
  ]
})
export class HomeModule {
}
