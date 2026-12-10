import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {ChargeOrderComponent} from './chargeOrder.component';
import {ChargeOrderListComponent} from './charge-order-list/charge-order-list.component';
import {AddChargeOrderComponent} from './add-charge-order/add-charge-order.component';
import {EditChargeOrderComponent} from './edit-charge-order/edit-charge-order.component';
import {ViewChargeOrderComponent} from './view-charge-order/view-charge-order.component';
import {RoleGuard} from '../../guards/role.guard';
import {BulkChargeOrderComponent} from './bulk-charge-order/bulk-charge-order.component';

const routes: Routes = [
  {
    path: '',
    component: ChargeOrderComponent,
    children: [
      {path: '', component: ChargeOrderListComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'charge-orders-home']}},
      {path: 'new', component: AddChargeOrderComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'charge-orders-add']}},
      {
        path: ':id/edit',
        component: EditChargeOrderComponent,
        canActivate: [RoleGuard],
        data: {roles: ['administrator', 'charge-orders-edit']}
      },
      {
        path: ':id/view',
        component: ViewChargeOrderComponent,
        canActivate: [RoleGuard],
        data: {roles: ['administrator', 'charge-orders-view']}
      },
      {path: 'bulk', component: BulkChargeOrderComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'assignation']}},
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ChargeOrderRoutingModule {
}
