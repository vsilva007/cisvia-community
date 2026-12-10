import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {RoleGuard} from '../../guards/role.guard';
import {ScheduleV2Component} from './schedule-v2/schedule-v2.component';
import {ScheduleComponent} from './schedule/schedule.component';

const routes: Routes = [
  {
    path: '', component: ScheduleV2Component, canActivate: [RoleGuard], data: {roles: ['administrator', 'scheduler']}
  },
  {
    path: 'v1', component: ScheduleComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'scheduler']}
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SchedulerRoutingModule {
}
