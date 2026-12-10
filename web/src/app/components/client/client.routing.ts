import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {ClientComponent} from './client.component';
import {ClientListComponent} from './client-list/client-list.component';
import {AddClientComponent} from './add-client/add-client.component';
import {EditClientComponent} from './edit-client/edit-client.component';
import {ViewClientComponent} from './view-client/view-client.component';
import {RoleGuard} from '../../guards/role.guard';

const routes: Routes = [
  {
    path: '',
    component: ClientComponent,
    children: [
      {path: '', component: ClientListComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'clients-home']}},
      {path: 'new', component: AddClientComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'clients-add']}},
      {path: ':id/edit', component: EditClientComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'clients-edit']}},
      {path: ':id/view', component: ViewClientComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'clients-view']}}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ClientRoutingModule {
}
