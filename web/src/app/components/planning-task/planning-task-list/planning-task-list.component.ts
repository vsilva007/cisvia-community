import {DemoAccessService} from '../../../services/demo-access.service';
import {Component, OnInit, ViewChild} from '@angular/core';
import {Constants} from '../../../common/constants';
import {StatusService} from '../../../services/status.service';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort} from '@angular/material/sort';
import {MatTableDataSource} from '@angular/material/table';
import {CommonUtils} from '../../../common/common.utils';
import {SelectionModel} from '@angular/cdk/collections';
import {Status} from '../../../model/status.model';
import {AuthorizationService} from '../../../services/authorization.service';
import {User} from '../../../model/user.model';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {forkJoin} from 'rxjs';
import {Observable} from 'rxjs';
import {PlanningTaskService} from '../../../services/planningTask.service';
import {PlanningTask} from '../../../model/planningTask.model';
import {PlanningTaskIncidenceService} from '../../../services/planningTaskIncidence.service';
import {PlanningTaskIncidenceNC} from '../../../model/planningTaskIncidenceNC.model';
import {PlanningTaskIncidenceNCFactory} from '../../../factories/planningTaskIncidenceNC.factory';
import {TranslateService} from '@ngx-translate/core';
import {Planning} from '../../../model/planning.model';
import {PlanningService} from '../../../services/planning.service';
import {ConfirmActionComponent} from '../../../dialog/confirm-action/confirm-action.component';
import $ from 'jquery';

@Component({
  standalone: false,
  selector: 'app-planning-task-list',
  templateUrl: './planning-task-list.component.html',
  styleUrls: ['./planning-task-list.component.css']
})
export class PlanningTaskListComponent implements OnInit {

  _planningTask = PlanningTask;
  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;

  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;

  dataSource: MatTableDataSource<PlanningTask> = new MatTableDataSource<PlanningTask>();
  selection = new SelectionModel<PlanningTask>(true, []);
  planningTasks: PlanningTask[] = [];
  planningId: string;
  planningFid: string;
  planning: Planning;

  statuses: Status[];
  statusesTo: Status[];
  planningStatuses: Status[];

  filteredValue_last: string = null;
  loading = true;

  constructor(
    public demoAccess: DemoAccessService,
    private translate: TranslateService,
    private authorizationService: AuthorizationService,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private planningService: PlanningService,
    private planningTaskService: PlanningTaskService,
    private planningTaskIncidenceService: PlanningTaskIncidenceService,
    private statusService: StatusService,
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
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

  applyFilter(filterValue: string, key: string) {
    if (filterValue.length > 0 && key && !key.includes('Enter') && !key.includes('Escape')) {
      return;
    }
    if (key.includes('Escape')) {
      filterValue = '';
    }
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    this.filterData(filterValue);
    this.filteredValue_last = filterValue;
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
        } else if (planningTask.caeName && planningTask.caeName.toLowerCase().includes(filter)) {
          res.push(planningTask);
        } else if (planningTask.caeNum && planningTask.caeNum.toLowerCase().includes(filter)) {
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
  }

  private getData() {
    this.loading = true;
    this.route.queryParams.subscribe(
      params => {
        this.planningFid = params['fid'];
      }
    );

    this.route.params.subscribe(
      params => {
        this.planningId = params['id'];
        forkJoin(
          this.statusService.get('planningTask'),
          this.statusService.get('planning'),
          this.planningTaskService.getWithPlanningId(params['id']),
          this.planningService.getById({id: this.planningId})
        ).subscribe(data => {
          this.statuses = data[0];
          this.statusesTo = this.mapStatusesTo(this.statuses);
          this.planningStatuses = data[1];
          this.planningTasks = data[2];
          this.planning = data[3];
          this.planningTasks = this.planningTasks.sort((a, b) => {
            return a.priority - b.priority;
          });
          this.dataSource.data = this.planningTasks.slice();
          this.planningTasks.forEach(planningTask => {
            this.planningTaskIncidenceService.getWithPlanningTaskId(planningTask.id).subscribe(
              res => {
                const incidences: PlanningTaskIncidenceNC[] = PlanningTaskIncidenceNCFactory.createFromArray(res);
                planningTask.incidences = incidences.length === 0 ? undefined : incidences;
              },
              error => {
                if (!error?.notified) this.toastr.error(CommonUtils.getTranslation(this.translate, 'TOAST_PLANNINGTASK_ERROR_INCIDENCE',
                  {value1: planningTask.fid}));
              }
            );
          });
          this.loading = false;
        });
      });
  }

  private mapStatusesTo(statuses: Status[]): Status[] {
    const res: Status[] = [];
    statuses.forEach(s => {
      if (s.id === PlanningTask.STATUS_COMPLETE ||
        s.id === PlanningTask.STATUS_INCIDENCE ||
        s.id === PlanningTask.STATUS_GENERATED) {
        return;
      } // continue
      res.push(s);
    });
    return res;
  }

  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  masterToggle() {
    this.isAllSelected() ?
      this.selection.clear() :
      this.dataSource.data.forEach(row => this.selection.select(row));
  }

  doMenuAction(event: any) {
    if (event.value.includes('remove')) {
      const ids: string[] = [];
      const fids: string[] = [];
      this.dataSource.data.forEach((row, index) => {
        if (this.selection.isSelected(row) && row.status === PlanningTask.STATUS_GENERATED) {
          ids.push(row.id);
          fids.push(row.fid);
        }
      });
      if (ids.length === 0) {
        this.toastr.warning('No elements can be deleted');
        return;
      }
      this.openRemoveConfirmDialog(ids, fids);
    }
    if (event.value.includes('refresh')) {
      this.getData();
    }
  }

  view(id: string) {
    this.router.navigate(['/tasks/' + id + '/view']);
  }

  goToPlanningTaskIncidences(id: any) {
    const planningTask: PlanningTask = this.planningTasks.find(p => p.id === id);
    this.router.navigate(['/incidences/' + id], {queryParams: {fid: planningTask.fid}});
  }

  getRouteForNew(): string {
    return '/tasks/' + this.planningId + '/new';
  }

  hasValidStatus(): boolean {
    return this.planning.status === Planning.STATUS_COMPLETED;
  }

  beforeRemove(id: string, fid: string) {
    const ids: string[] = [];
    const fids: string[] = [];
    ids.push(id);
    fids.push(fid);
    this.openRemoveConfirmDialog(ids, fids);
  }

  openRemoveConfirmDialog(ids: string[], fids: string[]) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '35em';
    dialogConfig.data = {
      entity: CommonUtils.getTranslation(this.translate, 'TASK').toLowerCase(),
      verb: CommonUtils.getTranslation(this.translate, 'DELETE'),
      ids: ids,
      fids: fids
    };

    const reference = this.dialog.open(ConfirmActionComponent, dialogConfig);

    reference.afterClosed().subscribe(
      result => {
        if (result) {
          let oks = 0;
          let kos = 0;
          let total = 0;
          ids.forEach((id) => {
            this.remove(id).subscribe(
              res => {
                if (res.status) {
                  oks++;
                  total++;
                } else {
                  kos++;
                  total++;
                }
                if (ids.length === 1 && oks) {
                  this.toastr.success('Task ' + fids[0] + ' has successfuly been deleted.');
                }
                if (ids.length === 1 && kos) {
                  if (res.error.code) {
                    this.toastr.error(CommonUtils.getTranslation(this.translate, 'ERROR_' + res.error.code));
                  } else {
                    this.toastr.error('Fail deleting task ' + fids[0] + '.');
                  }
                }
                if (ids.length > 1 && total === ids.length) {
                  this.toastr.warning(oks + ' tasks(s) deleted successfully, ' + kos + ' failed.');
                }
              }
            );
          });
        }
      }
    );
  }

  remove(id: string): Observable<any> {
    return new Observable((observer) => {
      this.planningTaskService.delete(id).subscribe(task => {
        const list: PlanningTask[] = this.dataSource.data;
        list.splice(list.findIndex(ob => ob.id === id), 1);
        this.planningTasks.splice(this.planningTasks.findIndex(ob => ob.id === id), 1);
        this.dataSource.data = list;
        this.selection.clear();
        observer.next({status: true});
      }, error => {
        observer.next({status: false, error: error});
      });
    });
  }

  private resetEditMode() {
    this.dataSource.data.forEach(e => {
      e.editStatus = false;
    });
  }

  goLiveEditModeForStatus(element: PlanningTask) {
    this.resetEditMode();
    if (!element) {
      return;
    }

    if (this.planning.status !== Planning.STATUS_PROGRESS) {
      this.toastr.warning(CommonUtils.getTranslation(this.translate, 'TOAST_PLANNINGTASK_CANNOT_UPDATE1',
        {value1: this.mapStatus(this.planning.status, this.planningStatuses)}));
      return;
    }
    if (element.status === PlanningTask.STATUS_GENERATED) {
      this.toastr.warning(CommonUtils.getTranslation(this.translate, 'TOAST_PLANNINGTASK_CANNOT_UPDATE2'));
      return;
    }

    element.editStatus = !element.editStatus;

    setTimeout(() => {
      $('#task_' + element.fid).focus();
    });
  }

  elementStatusChanges(element: PlanningTask, status: any) {
    this.resetEditMode();
    $('#task_' + element.fid).unbind();

    if (status === 'cancel') {
      return;
    }

    const current: PlanningTask = this.planningTasks.find(pt => pt.id === element.id);
    if (current.status === status) {
      return;
    }

    this.updatePlanningTaskStatus(element, status);
  }

  private updatePlanningTaskStatus(planningTask: PlanningTask, status: any) {
    this.planningTaskService.updateStatus(planningTask.id, status).subscribe(
      pt => {
        const current: PlanningTask = this.planningTasks.find(element => element.id === pt.id);
        current.status = pt.status;
        this.toastr.success(CommonUtils.getTranslation(this.translate, 'TOAST_PLANNINGTASK_UPDATE_STATUS_OK',
          {value1: this.mapStatus(current.status, this.statuses), value2: planningTask.fid}));
      },
      error => {
        if (!error?.notified) this.toastr.error(CommonUtils.getTranslation(this.translate, 'TOAST_PLANNINGTASK_UPDATE_STATUS_ERROR'));
      }
    );
  }
}
