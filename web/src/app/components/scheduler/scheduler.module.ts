import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {StatusService} from '../../services/status.service';
import {UserService} from '../../services/user.service';
import {OrderService} from '../../services/order.service';
import {SchedulerComponent} from './scheduler.component';
import {SchedulerRoutingModule} from './scheduler.routing';
import {PlanningService} from '../../services/planning.service';
import {ChargeOrderService} from '../../services/charge-order.service';
import {ScheduleV2Component} from './schedule-v2/schedule-v2.component';
import {ProductService} from '../../services/product.service';
import {ClientService} from '../../services/client.service';
import {LocationService} from '../../services/location.service';

@NgModule({
  imports: [
    SharedModule,
    SchedulerRoutingModule,
    MatPaginatorModule,
    MatSortModule,
  ],
  declarations: [
    SchedulerComponent,
    ScheduleV2Component
  ],
  providers: [
    PlanningService,
    StatusService,
    OrderService,
    UserService,
    ChargeOrderService,
    ProductService,
    ClientService,
    LocationService,
  ]
})
export class SchedulerModule {
}
