import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {AddProductComponent} from './add-product/add-product.component';
import {EditProductComponent} from './edit-product/edit-product.component';
import {ProductListComponent} from './product-list/product-list.component';
import {ProductRoutingModule} from './product.routing';
import {ProductComponent} from './product.component';
import {ProductService} from '../../services/product.service';
import {ViewProductComponent} from './view-product/view-product.component';

@NgModule({
  imports: [
    SharedModule,
    ProductRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    ProductComponent,
    AddProductComponent,
    EditProductComponent,
    ProductListComponent,
    ViewProductComponent,
  ],
  providers: [
    ProductService
  ]
})
export class ProductModule {
}
