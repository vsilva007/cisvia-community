import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {CaeComponent} from './cae.component';
import {CaeService} from '../../services/cae.service';
import {CaeRoutingModule} from './cae.routing';
import {CaeListComponent} from './cae-list/cae-list.component';
import {EditCaeComponent} from './edit-cae/edit-cae.component';
import {ViewCaeComponent} from './view-cae/view-cae.component';
import {AddCaeComponent} from './add-cae/add-cae.component';

@NgModule({
  imports: [
    SharedModule,
    CaeRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    CaeComponent,
    CaeListComponent,
    EditCaeComponent,
    AddCaeComponent,
    ViewCaeComponent
  ],
  providers: [
    CaeService
  ]
})
export class CaeModule {
}
