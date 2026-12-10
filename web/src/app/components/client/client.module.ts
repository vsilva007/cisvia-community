import {NgModule} from '@angular/core';
import {ClientComponent} from './client.component';
import {ClientRoutingModule} from './client.routing';
import {ClientListComponent} from './client-list/client-list.component';
import {ClientService} from '../../services/client.service';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {AddClientComponent} from './add-client/add-client.component';
import {EditClientComponent} from './edit-client/edit-client.component';
import {ViewClientComponent} from './view-client/view-client.component';
import {ConstantService} from '../../services/constant.service';
import {LocationService} from '../../services/location.service';
import {BaseService} from '../../services/base.service';

@NgModule({
  imports: [
    SharedModule,
    ClientRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    ClientComponent,
    ClientListComponent,
    AddClientComponent,
    EditClientComponent,
    ViewClientComponent,
  ],
  providers: [
    ClientService,
    ConstantService,
    LocationService,
    BaseService
  ]
})
export class ClientModule {
}
