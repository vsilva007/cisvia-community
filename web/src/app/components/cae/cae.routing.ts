import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {RoleGuard} from '../../guards/role.guard';
import {AddCaeComponent} from './add-cae/add-cae.component';
import {EditCaeComponent} from './edit-cae/edit-cae.component';
import {CaeListComponent} from './cae-list/cae-list.component';
import {CaeComponent} from './cae.component';
import {ViewCaeComponent} from './view-cae/view-cae.component';

const routes: Routes = [
  {
    path: '',
    component: CaeComponent,
    children: [
      {path: '', component: CaeListComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'cae-home']}},
      {path: 'new', component: AddCaeComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'cae-add']}},
      {path: ':id/edit', component: EditCaeComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'cae-edit']}},
      {path: ':id/view', component: ViewCaeComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'cae-view']}}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CaeRoutingModule {
}
