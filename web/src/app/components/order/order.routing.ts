import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {OrderComponent} from './order.component';
import {OrderListComponent} from './order-list/order-list.component';
import {AddOrderComponent} from './add-order/add-order.component';
import {EditOrderComponent} from './edit-order/edit-order.component';
import {ViewOrderComponent} from './view-order/view-order.component';
import {RoleGuard} from '../../guards/role.guard';

const routes: Routes = [
  {
    path: '',
    component: OrderComponent,
    children: [
      {path: '', component: OrderListComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'orders-home']}},
      {path: 'new', component: AddOrderComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'orders-add']}},
      {path: ':id/edit', component: EditOrderComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'orders-edit']}},
      {path: ':id/view', component: ViewOrderComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'orders-view']}}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OrderRoutingModule {
}
