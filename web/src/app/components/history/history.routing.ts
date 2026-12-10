import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {RoleGuard} from '../../guards/role.guard';
import {HistoryComponent} from './history.component';
import {OrderHistoryListComponent} from './order-history-list/order-history-list.component';
import {ChargeOrderHistoryListComponent} from './charge-order-history-list/charge-order-history-list.component';
import {PlanningHistoryListComponent} from './planning-history-list/planning-history-list.component';

const routes: Routes = [
  {
    path: '',
    component: HistoryComponent,
    children: [
      {
        path: 'orders',
        component: OrderHistoryListComponent,
        canActivate: [RoleGuard],
        data: {roles: ['administrator', 'history-orders-list']}
      },
      {
        path: 'chargeOrders',
        component: ChargeOrderHistoryListComponent,
        canActivate: [RoleGuard],
        data: {roles: ['administrator', 'history-charge-orders-list']}
      },
      {
        path: 'plannings',
        component: PlanningHistoryListComponent,
        canActivate: [RoleGuard],
        data: {roles: ['administrator', 'history-plannings-list']}
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HistoryRoutingModule {
}
