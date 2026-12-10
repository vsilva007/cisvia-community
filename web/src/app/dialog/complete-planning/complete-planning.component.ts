import {Component, Inject, OnInit, ViewChild} from '@angular/core';
import {AuthorizationService} from '../../services/authorization.service';
import {Status} from '../../model/status.model';
import {forkJoin} from 'rxjs';
import {Constants} from '../../common/constants';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material/dialog';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort} from '@angular/material/sort';
import {MatTableDataSource} from '@angular/material/table';
import {CommonUtils} from '../../common/common.utils';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {User} from '../../model/user.model';
import {PlanningTaskService} from '../../services/planningTask.service';
import {StatusService} from '../../services/status.service';
import {SelectionModel} from '@angular/cdk/collections';
import {PlanningTask} from '../../model/planningTask.model';
import {ConfirmActionComponent} from '../confirm-action/confirm-action.component';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';

@Component({
  standalone: false,
  selector: 'app-complete-planning',
  templateUrl: './complete-planning.component.html',
  styleUrls: ['./complete-planning.component.css']
})
export class CompletePlanningComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;

  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;

  public form: UntypedFormGroup;
  public errors = {
    details: {error: false, errorTag: ''},
    task: {error: false, errorTag: ''},
  };

  dataSource: MatTableDataSource<PlanningTask> = new MatTableDataSource<PlanningTask>();
  selection = new SelectionModel<PlanningTask>(false, []);
  planningTasks: PlanningTask[] = [];
  planningId: string;
  planningFid: string;

  statuses: Status[];

  loading = true;

  constructor(
    private dialogRef: MatDialogRef<ConfirmActionComponent>,
    @Inject(MAT_DIALOG_DATA) data,
    private authorizationService: AuthorizationService,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private formBuilder: UntypedFormBuilder,
    private planningTaskService: PlanningTaskService,
    private statusService: StatusService,
  ) {
    this.planningId = data.planningId;
    this.planningFid = data.planningFid;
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
    setTimeout(() => {
      const res: PlanningTask[] = [];
      this.planningTasks.forEach(planningTask => {
        if (planningTask.fid && planningTask.fid.toLowerCase().includes(filter)) {
          res.push(planningTask);
        } else if (planningTask.product && planningTask.product.toLowerCase().includes(filter)) {
          res.push(planningTask);
        } else if (planningTask.quantity && planningTask.quantity.toString().toLowerCase().includes(filter)) {
          res.push(planningTask);
        } else if (planningTask.clientName && planningTask.clientName.toLowerCase().includes(filter)) {
          res.push(planningTask);
        } else if (planningTask.locationName && planningTask.locationName.toLowerCase().includes(filter)) {
          res.push(planningTask);
        } else if (planningTask.chargeOrderCode && planningTask.chargeOrderCode.toLowerCase().includes(filter)) {
          res.push(planningTask);
        } else if (planningTask.terminalName && planningTask.terminalName.toLowerCase().includes(filter)) {
          res.push(planningTask);
        } else if (this.mapStatus(planningTask.status, this.statuses).includes(filter)) {
          res.push(planningTask);
        }
      });
      this.dataSource.data = res;
    });
  }

  ngOnInit() {
    this.getData();
    this.user = this.authorizationService.getCurrentUser();
    this.form = this.formBuilder.group({
      details: ['', Validators.required],
    });
  }

  private getData() {
    this.loading = true;
    forkJoin(
      this.statusService.get('planningTask'),
      this.planningTaskService.getWithPlanningId(this.planningId)
    ).subscribe(data => {
      this.statuses = data[0];
      this.planningTasks = data[1];
      this.planningTasks = this.planningTasks.sort((a, b) => {
        return a.priority - b.priority;
      });
      this.dataSource.data = this.planningTasks.slice();
      this.loading = false;
    });
  }

  confirm() {
    const selectionFound = this.selectionFound();
    if (this.form.valid && selectionFound) {
      this.dataSource.data.forEach(row => {
        if (this.selection.isSelected(row)) {
          this.dialogRef.close(
            {
              planningTaskId: row.id,
              details: this.form.controls['details'].value
            }
          );
        }
      });
    } else {
      if (!selectionFound) {
        this.errors.task = {error: true, errorTag: 'SELECT_TASK'};
      }
      if (!this.form.controls['details'].valid) {
        this.errors.details = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  private selectionFound(): boolean {
    let select = false;
    this.dataSource.data.forEach(row => {
      if (this.selection.isSelected(row)) {
        select = true;
      }
    });
    return select;
  }

  cancel() {
    this.dialogRef.close();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

}
