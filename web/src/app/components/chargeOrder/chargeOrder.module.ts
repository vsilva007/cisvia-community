import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {ChargeOrderListComponent} from './charge-order-list/charge-order-list.component';
import {EditChargeOrderComponent} from './edit-charge-order/edit-charge-order.component';
import {AddChargeOrderComponent} from './add-charge-order/add-charge-order.component';
import {ChargeOrderComponent} from './chargeOrder.component';
import {ChargeOrderRoutingModule} from './chargeOrder.routing';
import {ChargeOrderService} from '../../services/charge-order.service';
import {StatusService} from '../../services/status.service';
import {ViewChargeOrderComponent} from './view-charge-order/view-charge-order.component';
import {OrderService} from '../../services/order.service';
import {ProviderService} from '../../services/provider.service';
import {TerminalService} from '../../services/terminal.service';
import {CaeService} from '../../services/cae.service';
import {ProductService} from '../../services/product.service';
import {LocationService} from '../../services/location.service';
import {ClientService} from '../../services/client.service';
import {BulkChargeOrderComponent} from './bulk-charge-order/bulk-charge-order.component';

@NgModule({
  imports: [
    SharedModule,
    ChargeOrderRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    ChargeOrderComponent,
    ChargeOrderListComponent,
    EditChargeOrderComponent,
    AddChargeOrderComponent,
    ViewChargeOrderComponent,
    BulkChargeOrderComponent
  ],
  providers: [
    ChargeOrderService,
    StatusService,
    OrderService,
    ProviderService,
    ProductService,
    TerminalService,
    CaeService,
    LocationService,
    ClientService
  ]
})
export class ChargeOrderModule {
}
