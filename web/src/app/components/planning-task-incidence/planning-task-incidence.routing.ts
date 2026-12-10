import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {RoleGuard} from '../../guards/role.guard';
import {PlanningTaskIncidenceComponent} from './planning-task-incidence.component';
import {PlanningTaskIncidenceListComponent} from './planning-task-incidence-list/planning-task-incidence-list.component';
import {AddPlanningTaskIncidenceComponent} from './add-planning-task-incidence/add-planning-task-incidence.component';

const routes: Routes = [
  {
    path: '',
    component: PlanningTaskIncidenceComponent,
    children: [
      {path: '', component: PlanningTaskIncidenceListComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'planning-task-incidences-home']}},
      {path: 'new', component: AddPlanningTaskIncidenceComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'planning-task-incidences-add']}},
      {
        path: ':id',
        component: PlanningTaskIncidenceListComponent,
        canActivate: [RoleGuard],
        data: {roles: ['administrator', 'planning-task-incidences-home']}
      },
      {
        path: ':id/new',
        component: AddPlanningTaskIncidenceComponent,
        canActivate: [RoleGuard],
        data: {roles: ['administrator', 'planning-task-incidences-add']}
      },
      // { path: ':id/edit', component: EditPlanningTaskComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'planning-tasks-edit']} },
      // { path: ':id/view', component: ViewPlanningTaskComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'planning-tasks-view']} }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PlanningTaskIncidenceRoutingModule {
}
