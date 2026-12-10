import {Component, Inject, OnInit, ViewChild} from '@angular/core';
import {AuthorizationService} from '../../services/authorization.service';
import {Constants} from '../../common/constants';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material/dialog';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort} from '@angular/material/sort';
import {MatTableDataSource} from '@angular/material/table';
import {PlanningTaskService} from '../../services/planningTask.service';
import {PlanningTask} from '../../model/planningTask.model';
import {Status} from '../../model/status.model';
import {StatusService} from '../../services/status.service';
import {forkJoin} from 'rxjs';
import {CommonUtils} from '../../common/common.utils';
import {User} from '../../model/user.model';
import {Planning} from '../../model/planning.model';
import {TranslateService} from '@ngx-translate/core';
import {PlanningService} from '../../services/planning.service';
import {ProductQuantity} from '../../model/productQuantity.model';

@Component({
  standalone: false,
  selector: 'app-confirm-planning-quantities',
  templateUrl: './confirm-planning-quantities.component.html',
  styleUrls: ['./confirm-planning-quantities.component.css']
})
export class ConfirmPlanningQuantitiesComponent implements OnInit {

  _planning = Planning;
  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;

  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;

  public errors = {
    quantity: {error: false, errorTag: ''},
  };

  dataSource: MatTableDataSource<{ task: PlanningTask, confirmedQuantity: number }> = new MatTableDataSource<{ task: PlanningTask, confirmedQuantity: number }>();
  planningTasks: PlanningTask[] = [];
  quantities: ProductQuantity[] = [];
  planningId: string;
  planningFid: string;
  planningStatus: number;

  statuses: Status[];

  loading: boolean = true;
  failed = false;
  rows: {task: PlanningTask, confirmedQuantity: number}[] = [];

  constructor(
    private translate: TranslateService,
    private dialogRef: MatDialogRef<ConfirmPlanningQuantitiesComponent>,
    @Inject(MAT_DIALOG_DATA) data,
    private authorizationService: AuthorizationService,
    private dialog: MatDialog,
    private planningTaskService: PlanningTaskService,
    private statusService: StatusService,
    private planningService: PlanningService
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    this.planningId = data.planningId;
    this.planningFid = data.planningFid;
    this.planningStatus = data.planningStatus;
  }

  private paginator: MatPaginator;

  @ViewChild(MatPaginator, { static: false }) set matPaginator(mp: MatPaginator) {
    this.paginator = mp;
    this.setDataSourceAttributes();
  }

  private sort: MatSort;

  @ViewChild(MatSort, { static: false }) set matSort(ms: MatSort) {
    this.sort = ms;
    this.setDataSourceAttributes();
  }

  setDataSourceAttributes() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(filterValue: string) {
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    this.filterData(filterValue);
  }

  private filterData(filter: string) {
    this.dataSource.filterPredicate = (row, text) => [row.task.fid, row.task.product, row.task.quantity,
      row.task.clientName, row.task.locationName, row.task.chargeOrderCode, row.task.terminalName]
      .some(value => String(value ?? '').toLowerCase().includes(text));
    this.dataSource.filter = filter;
  }

  ngOnInit() {
    this.user = this.authorizationService.getCurrentUser();
    this.getData();
  }

  getData() {
    this.loading = true;
    this.failed = false;
    forkJoin(
      this.statusService.get('planningTask'),
      this.planningTaskService.getWithPlanningId(this.planningId),
      this.planningService.getQuantities(this.planningId)
    ).subscribe(data => {
      this.statuses = data[0];
      this.planningTasks = data[1];
      this.quantities = data[2];
      this.planningTasks = this.planningTasks.sort((a, b) => {
        return a.priority - b.priority;
      });
      this.rows = this.planningTasks.map(task => ({task, confirmedQuantity: this.getConfirmedQuantity(task)}));
      this.dataSource.data = this.rows;
      this.loading = false;
    }, () => { this.loading = false; this.failed = true; });
  }

  confirm() {
    let res: { task: { taskId: string, confirmedQuantity: number } }[] = [];
    if (this.loading || this.failed || !this.rows.length) return;
    if (this.rows.some(row => row.confirmedQuantity == null || !Number.isFinite(Number(row.confirmedQuantity)) || Number(row.confirmedQuantity) < 0)) {
      this.errors.quantity = {error: true, errorTag: 'PLANNING_INVALID_QUANTITIES'}; return;
    }
    this.rows.forEach(element => {
      res.push({task: {taskId: element.task.id, confirmedQuantity: Number(element.confirmedQuantity)}});
    });

    let totalLoad: number = 0;
    let totalUnload: number = 0;
    res.forEach(r => {
      let task: PlanningTask = this.planningTasks.find(task => task.id === r.task.taskId);
      if (task.type === PlanningTask.TYPE_LOAD) {
        totalLoad += r.task.confirmedQuantity;
      } else if (task.type === PlanningTask.TYPE_UNLOAD) {
        totalUnload += r.task.confirmedQuantity;
      }
    });

    if (totalLoad == totalUnload) {
      this.dialogRef.close(
        {
          planningTaskQuantities: res
        }
      );
    } else {
      this.errors.quantity = {error: true, errorTag: CommonUtils.getTranslation(this.translate, 'PLANNING_COMPLETE_QUANTITIES_UNMATCH')};
    }
  }

  cancel() {
    this.dialogRef.close();
  }

  restartQuantity(element: { task: PlanningTask, confirmedQuantity: number }) {
    this.revalidateField('quantity');
    if (element.confirmedQuantity === 0) {
      element.confirmedQuantity = null;
    }

  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  private getConfirmedQuantity(planningTask: PlanningTask): number {
    if (this.planningStatus !== Planning.STATUS_COMPLETED) {
      return 0;
    }

    let quantity: ProductQuantity = this.quantities.find(q => q.productId === planningTask.orderProductReference);
    if (quantity) {
      return quantity.confirmedQuantity;
    } else {
      return 0;
    }
  }
}
