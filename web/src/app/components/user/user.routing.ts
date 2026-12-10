import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {UserListComponent} from './user-list/user-list.component';
import {AddUserComponent} from './add-user/add-user.component';
import {EditUserComponent} from './edit-user/edit-user.component';
import {UserComponent} from './user.component';
import {ViewUserComponent} from './view-user/view-user.component';
import {RoleGuard} from '../../guards/role.guard';

const routes: Routes = [
  {
    path: '',
    component: UserComponent,
    children: [
      {path: '', component: UserListComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'users-home']}},
      {path: 'new', component: AddUserComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'users-add']}},
      {path: ':id/edit', component: EditUserComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'users-edit']}},
      {path: ':id/view', component: ViewUserComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'users-view']}}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserRoutingModule {
}
