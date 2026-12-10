import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {HistoryComponent} from './history.component';
import {HistoryRoutingModule} from './history.routing';
import {OrderHistoryListComponent} from './order-history-list/order-history-list.component';
import {ChargeOrderHistoryListComponent} from './charge-order-history-list/charge-order-history-list.component';
import {PlanningHistoryListComponent} from './planning-history-list/planning-history-list.component';
import {OrderService} from '../../services/order.service';
import {ChargeOrderService} from '../../services/charge-order.service';
import {PlanningService} from '../../services/planning.service';
import {StatusService} from '../../services/status.service';
import {ClientService} from '../../services/client.service';
import {LocationService} from '../../services/location.service';
import {ProductService} from '../../services/product.service';
import {PlanningTaskIncidenceService} from '../../services/planningTaskIncidence.service';

@NgModule({
  imports: [
    SharedModule,
    HistoryRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    HistoryComponent,
    OrderHistoryListComponent,
    ChargeOrderHistoryListComponent,
    PlanningHistoryListComponent
  ],
  providers: [
    OrderService,
    ChargeOrderService,
    PlanningService,
    PlanningTaskIncidenceService,
    StatusService,
    ClientService,
    LocationService,
    ProductService
  ]
})
export class HistoryModule {
}
