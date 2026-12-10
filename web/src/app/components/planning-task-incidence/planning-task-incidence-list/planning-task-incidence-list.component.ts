import {DemoAccessService} from '../../../services/demo-access.service';
import {Component, OnInit} from '@angular/core';
import {AuthorizationService} from '../../../services/authorization.service';
import {forkJoin, of, Subject, Subscription} from 'rxjs';
import {takeUntil} from 'rxjs/operators';
import {Observable} from 'rxjs';
import {Constants} from '../../../common/constants';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatTableDataSource} from '@angular/material/table';
import {CommonUtils} from '../../../common/common.utils';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {User} from '../../../model/user.model';
import {SelectionModel} from '@angular/cdk/collections';
import {PlanningTaskIncidence} from '../../../model/planningTaskIncidence.model';
import {PlanningTaskIncidenceService} from '../../../services/planningTaskIncidence.service';
import {ConfirmActionComponent} from '../../../dialog/confirm-action/confirm-action.component';
import {TranslateService} from '@ngx-translate/core';
import {PlanningTaskService} from '../../../services/planningTask.service';
import {PlanningTask} from '../../../model/planningTask.model';

@Component({
  standalone: false,
  selector: 'app-planning-task-incidence-list',
  templateUrl: './planning-task-incidence-list.component.html',
  styleUrls: ['./planning-task-incidence-list.component.css']
})
export class PlanningTaskIncidenceListComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;

  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;

  dataSource: MatTableDataSource<PlanningTaskIncidence> = new MatTableDataSource<PlanningTaskIncidence>();
  selection = new SelectionModel<PlanningTaskIncidence>(true, []);
  planningTaskIncidences: PlanningTaskIncidence[] = [];
  planningTaskId: string;
  planningTaskFid: string;
  planningTask: PlanningTask;

  filteredValue_last: string = null;
  loading = true;
  failed = false;
  private destroyed = new Subject<void>();
  private loadSubscription?: Subscription;
  editingId: string = null;
  editingNotes = '';
  savingNotes = false;

  editNotes(incidence: PlanningTaskIncidence) {
    this.editingId = incidence.id;
    this.editingNotes = incidence.notes || '';
  }

  saveNotes(incidence: PlanningTaskIncidence) {
    if (this.savingNotes || !this.editingNotes.trim()) return;
    this.savingNotes = true;
    this.planningTaskIncidenceService.update({id: incidence.id, notes: this.editingNotes}).subscribe({
      next: updated => { incidence.notes = updated.notes; this.editingId = null; this.savingNotes = false; },
      error: () => this.savingNotes = false
    });
  }

  constructor(
    public demoAccess: DemoAccessService,
    private translate: TranslateService,
    private authorizationService: AuthorizationService,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private planningTaskService: PlanningTaskService,
    private planningTaskIncidenceService: PlanningTaskIncidenceService,
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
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
      const res: PlanningTaskIncidence[] = [];
      this.planningTaskIncidences.forEach(planningTaskIncidence => {
        if (planningTaskIncidence.fid && planningTaskIncidence.fid.toLowerCase().includes(filter)) {
          res.push(planningTaskIncidence);
        } else if ([planningTaskIncidence.notes, planningTaskIncidence.planningTask?.fid, planningTaskIncidence.planningTask?.planningFid].some(value => value?.toLowerCase().includes(filter))) {
          res.push(planningTaskIncidence);
        }
      });
      this.dataSource.data = res;
    });
  }

  ngOnInit() {
    this.user = this.authorizationService.getCurrentUser();
    this.route.params.pipe(takeUntil(this.destroyed)).subscribe(params => {
      this.planningTaskId = params['id'];
      this.planningTaskFid = this.route.snapshot.queryParams['fid'];
      this.getData();
    });
  }

  ngOnDestroy() { this.destroyed.next(); this.destroyed.complete(); }

  private getData() {
    this.loading = true;
    this.failed = false;
    this.selection.clear();
    this.editingId = null;
    this.loadSubscription?.unsubscribe();
    this.loadSubscription = forkJoin([
      this.planningTaskId ? this.planningTaskService.getById({id: this.planningTaskId}) : of(null),
      this.planningTaskId ? this.planningTaskIncidenceService.getWithPlanningTaskId(this.planningTaskId) : this.planningTaskIncidenceService.get()
    ]).pipe(takeUntil(this.destroyed)).subscribe({
      next: ([task, incidences]) => {
        this.planningTask = task;
        this.planningTaskFid = task?.fid || this.planningTaskFid;
        this.planningTaskIncidences = [...incidences].sort((a, b) => b.created - a.created);
        this.dataSource.data = this.planningTaskIncidences;
        if (this.filteredValue_last) this.filterData(this.filteredValue_last);
        this.loading = false;
      },
      error: () => { this.loading = false; this.failed = true; }
    });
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
        if (this.selection.isSelected(row)) {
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

  openRemoveConfirmDialog(ids: string[], fids: string[]) {
    const entity: string = CommonUtils.getTranslation(this.translate, 'INCIDENCE');
    const verb: string = CommonUtils.getTranslation(this.translate, 'DELETE');

    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '35em';
    dialogConfig.data = {
      entity: entity.toLowerCase(),
      verb: verb,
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
                if (res) {
                  oks++;
                  total++;
                } else {
                  kos++;
                  total++;
                }
                if (ids.length === 1 && oks) {
                  this.toastr.success('Incidence ' + fids[0] + ' has successfully been deleted.');
                }
                if (ids.length > 1 && total === ids.length) {
                  this.toastr.warning(oks + ' incidence(s) deleted successfully, ' + kos + ' failed.');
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
      this.planningTaskIncidenceService.delete(id).subscribe(clients => {
        const list: PlanningTaskIncidence[] = this.dataSource.data;
        list.splice(list.findIndex(ob => ob.id === id), 1);
        this.planningTaskIncidences.splice(this.planningTaskIncidences.findIndex(ob => ob.id === id), 1);
        this.dataSource.data = list;
        this.selection.clear();
        observer.next(true);
      }, error => {
        observer.next(false);
      });
    });
  }

  beforeRemove(id: string, fid: string) {
    const ids: string[] = [];
    const fids: string[] = [];
    ids.push(id);
    fids.push(fid);
    this.openRemoveConfirmDialog(ids, fids);
  }

  view(id: string) {
    this.router.navigate(['/tasks/' + id + '/view']);
  }

  getRouteForNew(): string {
    return this.planningTaskId ? '/incidences/' + this.planningTaskId + '/new' : '/incidences/new';
  }

  getRouteForBack(): string {
    if (!this.planningTask) {
      return;
    }
    return '/tasks/' + this.planningTask.planningId;
  }
}
