import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {RoleGuard} from '../../guards/role.guard';
import {PlanningTaskComponent} from './planning-task.component';
import {PlanningTaskListComponent} from './planning-task-list/planning-task-list.component';
import {ViewPlanningTaskComponent} from './view-planning-task/view-planning-task.component';
import {EditPlanningTaskComponent} from './edit-planning-task/edit-planning-task.component';
import {AddPlanningTaskComponent} from './add-planning-task/add-planning-task.component';

const routes: Routes = [
  {
    path: '',
    component: PlanningTaskComponent,
    children: [
      {
        path: ':id',
        component: PlanningTaskListComponent,
        canActivate: [RoleGuard],
        data: {roles: ['administrator', 'planning-tasks-home']}
      },
      {
        path: ':id/new',
        component: AddPlanningTaskComponent,
        canActivate: [RoleGuard],
        data: {roles: ['administrator', 'planning-tasks-add']}
      },
      {
        path: ':id/edit',
        component: EditPlanningTaskComponent,
        canActivate: [RoleGuard],
        data: {roles: ['administrator', 'planning-tasks-edit']}
      },
      {
        path: ':id/view',
        component: ViewPlanningTaskComponent,
        canActivate: [RoleGuard],
        data: {roles: ['administrator', 'planning-tasks-view']}
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PlanningTaskRoutingModule {
}
