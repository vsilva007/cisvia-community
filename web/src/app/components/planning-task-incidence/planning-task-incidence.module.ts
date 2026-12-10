import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {StatusService} from '../../services/status.service';
import {UserService} from '../../services/user.service';
import {OrderService} from '../../services/order.service';
import {PlanningTaskIncidenceService} from '../../services/planningTaskIncidence.service';
import {PlanningTaskIncidenceComponent} from './planning-task-incidence.component';
import {PlanningTaskIncidenceRoutingModule} from './planning-task-incidence.routing';
import {PlanningTaskIncidenceListComponent} from './planning-task-incidence-list/planning-task-incidence-list.component';
import {AddPlanningTaskIncidenceComponent} from './add-planning-task-incidence/add-planning-task-incidence.component';
import {PlanningTaskService} from '../../services/planningTask.service';

@NgModule({
  imports: [
    SharedModule,
    PlanningTaskIncidenceRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    PlanningTaskIncidenceComponent,
    PlanningTaskIncidenceListComponent,
    AddPlanningTaskIncidenceComponent,
  ],
  providers: [
    PlanningTaskService,
    PlanningTaskIncidenceService,
    StatusService,
    OrderService,
    UserService
  ]
})
export class PlanningTaskIncidenceModule {
}
