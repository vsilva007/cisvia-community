import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {StatusService} from '../../services/status.service';
import {PlanningRoutingModule} from './planning.routing';
import {PlanningComponent} from './planning.component';
import {EditPlanningComponent} from './edit-planning/edit-planning.component';
import {PlanningListComponent} from './planning-list/planning-list.component';
import {ViewPlanningComponent} from './view-planning/view-planning.component';
import {AddPlanningComponent} from './add-planning/add-planning.component';
import {PlanningService} from '../../services/planning.service';
import {UserService} from '../../services/user.service';
import {OrderService} from '../../services/order.service';
import {PlanningTaskService} from '../../services/planningTask.service';
import {PlanningTaskIncidenceService} from '../../services/planningTaskIncidence.service';
import {ChargeOrderService} from '../../services/charge-order.service';

@NgModule({
  imports: [
    SharedModule,
    PlanningRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    PlanningComponent,
    EditPlanningComponent,
    AddPlanningComponent,
    PlanningListComponent,
    ViewPlanningComponent
  ],
  providers: [
    PlanningService,
    PlanningTaskService,
    PlanningTaskIncidenceService,
    StatusService,
    OrderService,
    UserService,
    ChargeOrderService
  ]
})
export class PlanningModule {
}
