import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {RoleGuard} from '../../guards/role.guard';
import {TerminalListComponent} from './terminal-list/terminal-list.component';
import {AddTerminalComponent} from './add-terminal/add-terminal.component';
import {TerminalComponent} from './terminal.component';
import {EditTerminalComponent} from './edit-terminal/edit-terminal.component';
import {ViewTerminalComponent} from './view-terminal/view-terminal.component';

const routes: Routes = [
  {
    path: '',
    component: TerminalComponent,
    children: [
      {path: '', component: TerminalListComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'terminal-home']}},
      {path: 'new', component: AddTerminalComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'terminal-add']}},
      {path: ':id/edit', component: EditTerminalComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'terminal-edit']}},
      {path: ':id/view', component: ViewTerminalComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'terminal-view']}}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TerminalRoutingModule {
}
