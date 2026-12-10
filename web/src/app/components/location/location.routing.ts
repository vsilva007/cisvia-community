import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {RoleGuard} from '../../guards/role.guard';
import {LocationComponent} from './location.component';
import {LocationListComponent} from './location/location-list/location-list.component';
import {AddLocationComponent} from './location/add-location/add-location.component';
import {EditLocationComponent} from './location/edit-location/edit-location.component';
import {ViewLocationComponent} from './location/view-location/view-location.component';

const routes: Routes = [
  {
    path: '',
    component: LocationComponent,
    children: [
      {path: '', component: LocationListComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'locations-home']}},
      {path: 'new', component: AddLocationComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'locations-add']}},
      {path: ':id/edit', component: EditLocationComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'locations-edit']}},
      {path: ':id/view', component: ViewLocationComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'locations-view']}}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LocationRoutingModule {
}
