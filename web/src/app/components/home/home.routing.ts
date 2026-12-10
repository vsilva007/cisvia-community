import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {HomeComponent} from './home.component';
import {RoleGuard} from '../../guards/role.guard';
import {HomeDashboardComponent} from './dashboard/home-dashboard/home-dashboard.component';

const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    children: [
      {
        path: '',
        component: HomeDashboardComponent,
        canActivate: [RoleGuard],
        data: {roles: ['administrator', 'home', 'orders-home', 'charge-orders-home', 'plannings-home', 'reports-home', 'scheduler', 'products-home', 'caes-home', 'clients-home', 'users-home', 'roles-home']}
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HomeRoutingModule {
}
