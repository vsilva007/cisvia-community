import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {RoleGuard} from '../../guards/role.guard';
import {AddBaseComponent} from './add-base/add-base.component';
import {EditBaseComponent} from './edit-base/edit-base.component';
import {BaseListComponent} from './base-list/base-list.component';
import {BaseComponent} from './base.component';
import {ViewBaseComponent} from './view-base/view-base.component';

const routes: Routes = [
  {
    path: '',
    component: BaseComponent,
    children: [
      {path: '', component: BaseListComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'base-home']}},
      {path: 'new', component: AddBaseComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'base-add']}},
      {path: ':id/edit', component: EditBaseComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'base-edit']}},
      {path: ':id/view', component: ViewBaseComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'base-view']}}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BaseRoutingModule {
}
