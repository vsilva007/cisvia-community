import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';
import {RoleGuard} from '../../guards/role.guard';
import {PlanningListComponent} from './planning-list/planning-list.component';
import {PlanningComponent} from './planning.component';
import {AddPlanningComponent} from './add-planning/add-planning.component';
import {EditPlanningComponent} from './edit-planning/edit-planning.component';
import {ViewPlanningComponent} from './view-planning/view-planning.component';

const routes: Routes = [
  {
    path: '',
    component: PlanningComponent,
    children: [
      {path: '', component: PlanningListComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'plannings-home']}},
      {path: 'new', component: AddPlanningComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'plannings-add']}},
      {path: ':id/edit', component: EditPlanningComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'plannings-edit']}},
      {path: ':id/view', component: ViewPlanningComponent, canActivate: [RoleGuard], data: {roles: ['administrator', 'plannings-view']}}
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PlanningRoutingModule {
}
