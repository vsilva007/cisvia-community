import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {ProviderComponent} from './provider.component';
import {ProviderListComponent} from './provider-list/provider-list.component';
import {AddProviderComponent} from './add-provider/add-provider.component';
import {EditProviderComponent} from './edit-provider/edit-provider.component';
import {ViewProviderComponent} from './view-provider/view-provider.component';
import {RoleGuard} from '../../guards/role.guard';

const routes: Routes = [
  {
    path: '',
    component: ProviderComponent,
    children: [
      {path: '', component: ProviderListComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'providers-home']}},
      {path: 'new', component: AddProviderComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'providers-add']}},
      {path: ':id/edit', component: EditProviderComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'providers-edit']}},
      {path: ':id/view', component: ViewProviderComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'providers-view']}}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProviderRoutingModule {
}
