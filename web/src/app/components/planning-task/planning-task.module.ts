import {NgModule} from '@angular/core';
import {SharedModule} from '../../common/shared.module';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {StatusService} from '../../services/status.service';
import {UserService} from '../../services/user.service';
import {OrderService} from '../../services/order.service';
import {PlanningTaskRoutingModule} from './planning-task.routing';
import {PlanningTaskComponent} from './planning-task.component';
import {PlanningTaskListComponent} from './planning-task-list/planning-task-list.component';
import {PlanningTaskService} from '../../services/planningTask.service';
import {ViewPlanningTaskComponent} from './view-planning-task/view-planning-task.component';
import {EditPlanningTaskComponent} from './edit-planning-task/edit-planning-task.component';
import {AddPlanningTaskComponent} from './add-planning-task/add-planning-task.component';
import {PlanningTaskIncidenceService} from '../../services/planningTaskIncidence.service';
import {CaeService} from '../../services/cae.service';
import {TerminalService} from '../../services/terminal.service';
import {ClientService} from '../../services/client.service';
import {ProductService} from '../../services/product.service';
import {LocationService} from '../../services/location.service';
import {PlanningService} from '../../services/planning.service';

@NgModule({
  imports: [
    SharedModule,
    PlanningTaskRoutingModule,
    MatPaginatorModule,
    MatSortModule
  ],
  declarations: [
    PlanningTaskComponent,
    EditPlanningTaskComponent,
    PlanningTaskListComponent,
    ViewPlanningTaskComponent,
    AddPlanningTaskComponent,
  ],
  providers: [
    PlanningService,
    PlanningTaskService,
    PlanningTaskIncidenceService,
    StatusService,
    OrderService,
    CaeService,
    TerminalService,
    ClientService,
    ProductService,
    LocationService,
    UserService
  ]
})
export class PlanningTaskModule {
}
