import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {TerminalRoutingModule} from './terminal.routing';
import {TerminalComponent} from './terminal.component';
import {TerminalListComponent} from './terminal-list/terminal-list.component';
import {EditTerminalComponent} from './edit-terminal/edit-terminal.component';
import {TerminalService} from '../../services/terminal.service';

@NgModule({
  imports: [
    SharedModule,
    TerminalRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    TerminalComponent,
    TerminalListComponent,
    EditTerminalComponent,
  ],
  providers: [
    TerminalService
  ]
})
export class TerminalModule {
}
