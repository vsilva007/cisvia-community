import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {RoleListComponent} from './role-list/role-list.component';
import {AddRoleComponent} from './add-role/add-role.component';
import {EditRoleComponent} from './edit-role/edit-role.component';
import {RoleComponent} from './role.component';
import {ViewRoleComponent} from './view-role/view-role.component';
import {RoleGuard} from '../../guards/role.guard';

const routes: Routes = [
  {
    path: '',
    component: RoleComponent,
    children: [
      {path: '', component: RoleListComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'roles-home']}},
      {path: 'new', component: AddRoleComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'roles-add']}},
      {path: ':id/edit', component: EditRoleComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'roles-edit']}},
      {path: ':id/view', component: ViewRoleComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'roles-view']}}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RoleRoutingModule {
}
