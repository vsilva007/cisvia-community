import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatDialogModule} from '@angular/material/dialog';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {LocationRoutingModule} from './location.routing';
import {LocationComponent} from './location.component';
import {LocationListComponent} from './location/location-list/location-list.component';
import {EditLocationComponent} from './location/edit-location/edit-location.component';
import {LocationService} from '../../services/location.service';
import {ConstantService} from '../../services/constant.service';
import {BaseService} from '../../services/base.service';

@NgModule({
  imports: [
    SharedModule,
    LocationRoutingModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule
  ],
  declarations: [
    LocationComponent,
    LocationListComponent,
    EditLocationComponent
  ],
  providers: [
    LocationService,
    ConstantService,
    BaseService
  ]
})
export class LocationModule {
}
