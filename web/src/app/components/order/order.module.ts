import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {EditOrderComponent} from './edit-order/edit-order.component';
import {AddOrderComponent} from './add-order/add-order.component';
import {OrderListComponent} from './order-list/order-list.component';
import {OrderRoutingModule} from './order.routing';
import {OrderComponent} from './order.component';
import {OrderService} from '../../services/order.service';
import {StatusService} from '../../services/status.service';
import {ProductService} from '../../services/product.service';
import {CaeService} from '../../services/cae.service';
import {TerminalService} from '../../services/terminal.service';
import {ClientService} from '../../services/client.service';
import {AddOrderClientComponent} from './add-order-client/add-order-client.component';
import {LocationService} from '../../services/location.service';
import {UserService} from '../../services/user.service';
import {PlanningService} from '../../services/planning.service';
import {EditOrderClientComponent} from './edit-order-client/edit-order-client.component';
import {ChargeOrderService} from '../../services/charge-order.service';

@NgModule({
  imports: [
    SharedModule,
    OrderRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    OrderComponent,
    EditOrderComponent,
    AddOrderComponent,
    OrderListComponent,
    AddOrderClientComponent,
    EditOrderClientComponent
  ],
  providers: [
    OrderService,
    StatusService,
    ProductService,
    CaeService,
    TerminalService,
    ClientService,
    LocationService,
    UserService,
    PlanningService,
    ChargeOrderService
  ],
  bootstrap: [
    AddOrderClientComponent,
    EditOrderClientComponent
  ]
})
export class OrderModule {
}
