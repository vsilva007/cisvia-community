import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {ProviderListComponent} from './provider-list/provider-list.component';
import {AddProviderComponent} from './add-provider/add-provider.component';
import {EditProviderComponent} from './edit-provider/edit-provider.component';
import {ProviderRoutingModule} from './provider.routing';
import {ProviderComponent} from './provider.component';
import {ProviderService} from '../../services/provider.service';
import {ViewProviderComponent} from './view-provider/view-provider.component';
import {TerminalService} from '../../services/terminal.service';

@NgModule({
  imports: [
    SharedModule,
    ProviderRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    ProviderComponent,
    ProviderListComponent,
    AddProviderComponent,
    EditProviderComponent,
    ViewProviderComponent,
  ],
  providers: [
    ProviderService,
    TerminalService
  ]
})
export class ProviderModule {
}
