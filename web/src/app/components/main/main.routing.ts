import {RouterModule} from '@angular/router';
import {NgModule} from '@angular/core';
import {LoginComponent} from '../login/login.component';
import {MainComponent} from './main.component';
import {LoginGuard} from '../../guards/login.guard';
import {AuthGuard} from '../../guards';
import {MapComponent} from '../map/map.component';
import {RoleGuard} from '../../guards/role.guard';
import {PageNotAuthorizedComponent} from '../page-not-authorized/page-not-authorized.component';
import {TraceComponent} from '../trace/trace.component';


@NgModule({
  imports: [
    RouterModule.forChild([
      {
        path: 'unauthorized',
        component: PageNotAuthorizedComponent
      },
      {
        path: 'login',
        component: LoginComponent,
        canActivate: [LoginGuard]
      },
      {
        path: '',
        component: MainComponent,
        canActivate: [AuthGuard],
        children: [
          {path: '', redirectTo: 'home', pathMatch: 'full'},
          {
            path: 'home',
            loadChildren: () => import('../home/home.module').then(m => m.HomeModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'home', 'orders-home', 'charge-orders-home', 'plannings-home', 'reports-home', 'scheduler', 'products-home', 'caes-home', 'clients-home', 'users-home', 'roles-home']}
          },
          {path: 'map', component: MapComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'map']}},
          {path: 'trace', component: TraceComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'trace']}},
          {
            path: 'users',
            loadChildren: () => import('../user/user.module').then(m => m.UserModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'users-home', 'users-view']}
          },
          {
            path: 'roles',
            loadChildren: () => import('../role/role.module').then(m => m.RoleModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'roles-home', 'roles-view']}
          },
          {
            path: 'clients',
            loadChildren: () => import('../client/client.module').then(m => m.ClientModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'clients-home', 'clients-view']}
          },
          {
            path: 'locations',
            loadChildren: () => import('../location/location.module').then(m => m.LocationModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'locations-home', 'locations-view']}
          },
          {
            path: 'providers',
            loadChildren: () => import('../provider/provider.module').then(m => m.ProviderModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'providers-home', 'providers-view']}
          },
          {
            path: 'terminals',
            loadChildren: () => import('../terminal/terminal.module').then(m => m.TerminalModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'terminals-home', 'terminals-view']}
          },
          {
            path: 'caes',
            loadChildren: () => import('../cae/cae.module').then(m => m.CaeModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'caes-home', 'caes-view']}
          },
          {
            path: 'bases',
            loadChildren: () => import('../base/base.module').then(m => m.BaseModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'bases-home', 'bases-view']}
          },
          {
            path: 'products',
            loadChildren: () => import('../product/product.module').then(m => m.ProductModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'products-home', 'products-view']}
          },
          {
            path: 'orders',
            loadChildren: () => import('../order/order.module').then(m => m.OrderModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'orders-home', 'orders-view']}
          },
          {
            path: 'chargeOrders',
            loadChildren: () => import('../chargeOrder/chargeOrder.module').then(m => m.ChargeOrderModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'charge-orders-home', 'charge-orders-view']}
          },
          {
            path: 'plannings',
            loadChildren: () => import('../planning/planning.module').then(m => m.PlanningModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'plannings-home', 'plannings-view']}
          },
          {
            path: 'tasks',
            loadChildren: () => import('../planning-task/planning-task.module').then(m => m.PlanningTaskModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'planning-tasks-home', 'planning-tasks-view']}
          },
          {
            path: 'incidences',
            loadChildren: () => import('../planning-task-incidence/planning-task-incidence.module').then(m => m.PlanningTaskIncidenceModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'planning-task-incidences-home', 'planning-task-incidences-view']}
          },
          {
            path: 'scheduler',
            loadChildren: () => import('../scheduler/scheduler.module').then(m => m.SchedulerModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'scheduler']}
          },
          {
            path: 'history',
            loadChildren: () => import('../history/history.module').then(m => m.HistoryModule),
            canActivate: [RoleGuard],
            data: {roles: ['administrator', 'history-orders-list', 'history-charge-orders-list', 'history-plannings-list']}
          },
        ]
      }
    ])
  ],
  exports: [RouterModule]
})
export class MainRouting {
}
