import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {ProductComponent} from './product.component';
import {ProductListComponent} from './product-list/product-list.component';
import {AddProductComponent} from './add-product/add-product.component';
import {EditProductComponent} from './edit-product/edit-product.component';
import {ViewProductComponent} from './view-product/view-product.component';
import {RoleGuard} from '../../guards/role.guard';

const routes: Routes = [
  {
    path: '',
    component: ProductComponent,
    children: [
      {path: '', component: ProductListComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'products-home']}},
      {path: 'new', component: AddProductComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'products-add']}},
      {path: ':id/edit', component: EditProductComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'products-edit']}},
      {path: ':id/view', component: ViewProductComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'products-view']}}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProductRoutingModule {
}
