import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {BaseComponent} from './base.component';
import {BaseService} from '../../services/base.service';
import {BaseRoutingModule} from './base.routing';
import {BaseListComponent} from './base-list/base-list.component';
import {EditBaseComponent} from './edit-base/edit-base.component';
import {ViewBaseComponent} from './view-base/view-base.component';
import {AddBaseComponent} from './add-base/add-base.component';
import {LocationService} from '../../services/location.service';
import {UserService} from '../../services/user.service';

@NgModule({
  imports: [
    SharedModule,
    BaseRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    BaseComponent,
    AddBaseComponent,
    EditBaseComponent,
    ViewBaseComponent,
    BaseListComponent
  ],
  providers: [
    BaseService,
    UserService,
    LocationService
  ]
})
export class BaseModule {
}
