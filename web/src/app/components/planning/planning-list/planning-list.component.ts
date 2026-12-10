import {statusTranslationKey} from '../../../common/entity-status';
import {DemoAccessService} from '../../../services/demo-access.service';
import {Component, OnInit, ViewChild} from '@angular/core';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort} from '@angular/material/sort';
import {MatTableDataSource} from '@angular/material/table';
import {User} from '../../../model/user.model';
import {ToastrService} from 'ngx-toastr';
import {AuthorizationService} from '../../../services/authorization.service';
import {StatusService} from '../../../services/status.service';
import {SelectionModel} from '@angular/cdk/collections';
import {Status} from '../../../model/status.model';
import {CommonUtils} from '../../../common/common.utils';
import {ConfirmActionComponent} from '../../../dialog/confirm-action/confirm-action.component';
import {ActivatedRoute, Router} from '@angular/router';
import {forkJoin} from 'rxjs';
import {Observable} from 'rxjs';
import {Constants} from '../../../common/constants';
import {Planning} from '../../../model/planning.model';
import {PlanningService} from '../../../services/planning.service';
import {CompletePlanningComponent} from '../../../dialog/complete-planning/complete-planning.component';
import {PlanningTaskIncidenceService} from '../../../services/planningTaskIncidence.service';
import {TranslateService} from '@ngx-translate/core';
import {FilterSessionService} from '../../../services/filter-session.service';
import {OrderClient} from '../../../model/orderClient.model';
import {differenceInDays, format, isAfter, isBefore, isSameDay, isSameMonth, isSameYear, subDays} from 'date-fns-legacy';
import {ChargeOrder} from '../../../model/chargeOrder.model';
import {ChargeOrderService} from '../../../services/charge-order.service';
import {NotificationComponent} from '../../../dialog/notification/notification.component';
import {Table} from 'primeng/table';
import {OrderProduct} from '../../../model/orderProduct.model';
import {PlanningCommons} from '../planning.common';
import {downloadCsv} from '../../../common/csv-export';
import {ConfirmPlanningQuantitiesComponent} from '../../../dialog/confirm-planning-quantities/confirm-planning-quantities.component';
import {EditPlanningPriorityComponent} from '../../../dialog/edit-planning-priority/edit-planning-priority.component';
import {ChargeOrderAdapter} from '../../../model/chargeOrderAdapter.model';
import {ChargeOrderProduct} from '../../../model/chargeOrderProduct.model';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {LazyLoadEvent} from 'primeng/api';

@Component({
  standalone: false,
  selector: 'app-planning-list',
  templateUrl: './planning-list.component.html',
  styleUrls: ['./planning-list.component.css']
})
export class PlanningListComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  isPlanningDeletable = PlanningCommons.isPlanningDeletable;
  isPlanningEditable = PlanningCommons.isPlanningEditable;
  isPlanningSendable = PlanningCommons.isPlanningSendable;
  constants = Constants;
  _planning = Planning;
  public user: User;

  public form: UntypedFormGroup;
  public errors = {
    date: {error: false, errorTag: ''}
  };
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  formatTimestampToDateTimeAndSplitPageBreak = CommonUtils.formatTimestampToDateTimeAndSplitPageBreak;
  formatDateTime = CommonUtils.formatDateTime;
  mapStatus = (id: number, statuses: Status[]) => this.translate.instant(statusTranslationKey('planning', id) || CommonUtils.mapStatus(id, statuses));
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;

  dataSource: MatTableDataSource<Planning> = new MatTableDataSource<Planning>();
  selection = new SelectionModel<Planning>(true, []);
  plannings: Planning[] = [];
  filteredPlannings: Planning[] = [];
  filteredPlannings_last: string = null;

  statuses: Status[];

  loading = true;
  totalRecords: number;

  @ViewChild('dataTable', { static: false }) dataTable: Table;
  @ViewChild('owlDate', { static: true }) owlDate;
  dateStart: Date;
  dateEnd: Date;

  constructor(
    public demoAccess: DemoAccessService,
    private translate: TranslateService,
    private filterSessionService: FilterSessionService,
    private authorizationService: AuthorizationService,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private formBuilder: UntypedFormBuilder,
    private planningService: PlanningService,
    private planningTaskIncidenceService: PlanningTaskIncidenceService,
    private statusService: StatusService,
    private chargeOrderService: ChargeOrderService,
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
    this.filteredPlannings_last = filterValue;
    this.filterSessionService.setPlanningFilter(filterValue);
  }

  private filterData(filter: string) {
    setTimeout(() => {
      const multiFilter: string[] = filter.split('+');
      let filterArray: any[] = new Array(multiFilter.length);

      multiFilter.forEach((filterValue, index) => {
        let res: Planning[] = [];
        filterValue = filterValue.trim();

        this.plannings.forEach(planning => {
          if (filterValue.startsWith('>') || filterValue.startsWith('<') || filterValue.startsWith('!')) {
            const operator: string = filterValue.charAt(0);
            const operands: string[] = filterValue.substring(1, filterValue.length).split('/');
            const today = CommonUtils.getStartOfDate(operands[0], operands[1], operands[2]);

            if (operator.includes('>') && isAfter(new Date(planning.tsStart), today)) {
              res.push(planning);
            } else if (operator.includes('<') && isBefore(new Date(planning.tsStart), today)) {
              res.push(planning);
            } else if (operator.includes('!') &&
              !(isSameDay(new Date(planning.tsStart), today)
                && isSameMonth(new Date(planning.tsStart), today)
                && isSameYear(new Date(planning.tsStart), today))) {
              res.push(planning);
            }

          } else if (planning.fid && planning.fid.toLowerCase().includes(filterValue)) {
            res.push(planning);
          } else if (planning.user && planning.user.name.toLowerCase().includes(filterValue)) {
            res.push(planning);
          } else if (planning.user && planning.user.surname.toLowerCase().includes(filterValue)) {
            res.push(planning);
          } else if (planning.order && planning.order.fid.toLowerCase().includes(filterValue)) {
            res.push(planning);
          } else if (planning.notes && planning.notes.toLowerCase().includes(filterValue)) {
            res.push(planning);
          } else if (this.formatDateTime(new Date(planning.tsStart)).includes(filterValue)) {
            res.push(planning);
          } else if (this.formatDateTime(new Date(planning.tsEnd)).includes(filterValue)) {
            res.push(planning);
          } else if (this.mapStatus(planning.status, this.statuses).toLowerCase().includes(filterValue)) {
            res.push(planning);
          } else {
            if (planning.order.chargeOrders) {
              planning.order.chargeOrders.some(co => {
                if (co.terminal.name.toLowerCase().includes(filterValue)) {
                  res.push(planning);
                  return true;
                } else if (co.code.toLowerCase().includes(filterValue)) {
                  res.push(planning);
                  return true;
                }
              });
            }
            if (planning.order.clients) {
              planning.order.clients.some(client => {
                if (client.client.name.toLowerCase().includes(filterValue)) {
                  res.push(planning);
                  return true;
                } else if (client.location.name.toLowerCase().includes(filterValue)) {
                  res.push(planning);
                  return true;
                } else {
                  client.products.some(product => {
                    if (product.product.name.toLowerCase().includes(filterValue)) {
                      res.push(planning);
                      return true;
                    } else if (product.quantity.toString().includes(filterValue)) {
                      res.push(planning);
                      return true;
                    } else if (product.price.toString().includes(filterValue)) {
                      res.push(planning);
                      return true;
                    }
                  });
                }
              });
            }
          }
        });
        filterArray[index] = res;
        res = null;
      });

      let filterResult: Planning[] = this.plannings.slice();
      filterArray.forEach((r, index) => {
        filterResult = filterResult.filter(value => -1 !== r.indexOf(value));
      });

      this.filteredPlannings = filterResult;
      this.totalRecords = this.filteredPlannings.length;
      this.dataSource.data = this.filteredPlannings.slice(0, 10);
      setTimeout(t => {
        if (this.dataSource.data.length > 0) {
          this.dataTable.first = 0;
        }
      }, 1000);

      filterArray = null;
      filterResult = null;
    });
  }

  ngOnInit() {
    this.filteredPlannings_last = this.filterSessionService.getPlanningFilter();
    this.user = this.authorizationService.getCurrentUser();
    this.form = this.formBuilder.group({
      date: ['', Validators.required]
    });
    let dateEnd = CommonUtils.parseOwlDate(this.filterSessionService.getDateEndFilter());
    let dateStart = CommonUtils.parseOwlDate(this.filterSessionService.getDateStartFilter());

    if (!this.filterSessionService.getDateStartFilter()) {
      dateEnd = new Date();
      dateStart = subDays(dateEnd, 29);
    }
    this.setDates(dateStart, dateEnd);
    this.initErrors();
    this.getData(dateStart, dateEnd);
  }

  private setDates(dateStart: Date, dateEnd: Date) {
    this.form.controls['date'].setValue([dateStart, dateEnd]);
    this.dateStart = dateStart;
    this.dateEnd = dateEnd;
    this.filterSessionService.setDateStartFilter(CommonUtils.formatDate(dateStart));
    this.filterSessionService.setDateEndFilter(CommonUtils.formatDate(dateEnd));
  }

  private initErrors() {
    this.errors = {
      date: {error: false, errorTag: ''}
    };
  }

  resetForm() {
    this.form.controls['date'].setValue('');
    this.owlDate.nativeElement.value = '';
    this.initErrors();
  }

  confirm() {
    const dateStart: Date = new Date(this.form.controls['date'].value[0]);
    const dateEnd: Date = new Date(this.form.controls['date'].value[1] ? this.form.controls['date'].value[1] : new Date());
    const isFromBeforeTo: boolean = isBefore(dateStart, dateEnd);
    const validDate: boolean = differenceInDays(dateEnd, dateStart) <= 30;

    if (this.form.valid && isFromBeforeTo && validDate) {
      this.setDates(dateStart, dateEnd);
      this.getData(this.dateStart, this.dateEnd);
    } else {
      if (!this.form.controls['date'].valid) {
        this.errors.date = {error: true, errorTag: 'FIELD_REQUIRED'};
        return;
      }
      if (!isFromBeforeTo) {
        this.errors.date = {error: true, errorTag: CommonUtils.getTranslation(this.translate, 'ENDDATE_LESS_STARTDATE')};
        return;
      }
      if (!validDate) {
        this.errors.date = {error: true, errorTag: CommonUtils.getTranslation(this.translate, 'RANGE_MAX')};
        return;
      }
    }

  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  private getData(dateStart: Date, dateEnd: Date) {
    this.loading = true;
    forkJoin(
      this.statusService.get('planning'),
      this.planningService.getForUser({userId: this.user.id, start: dateStart, end: dateEnd})
    ).subscribe(data => {
      this.statuses = data[0];
      this.plannings = data[1];
      this.filteredPlannings = this.plannings.slice();
      this.totalRecords = this.plannings.length;
      this.plannings = this.plannings.sort((a, b) => {
        return b.created - a.created;
      });
      this.dataSource.data = this.plannings.slice(0, 10);
      if (this.filteredPlannings_last) {
        this.applyFilter(this.filteredPlannings_last, 'Enter');
      }
      this.loading = false;
    });
  }

  loadLazy(event: LazyLoadEvent) {
    if (!CommonUtils.isEmpty(this.plannings) || !CommonUtils.isEmpty(this.filteredPlannings)) {
      this.dataSource.data = this.filteredPlannings.length > 0 ?
        this.filteredPlannings.slice(event.first, (event.first + event.rows)) :
        this.plannings.slice(event.first, (event.first + event.rows));
    }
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
        if (this.selection.isSelected(row) && PlanningCommons.isPlanningDeletable(row, this.user)) {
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
    if (event.value.includes('send')) {
      this.openSendBulkConfirmDialog();
    }
    if (event.value.includes('export')) {
      this.exportCSV();
    }
    if (event.value.includes('refresh')) {
      this.getData(this.dateStart, this.dateEnd);
    }
  }

  view(id: string) {
    this.router.navigate(['/plannings/' + id + '/view']);
  }

  openSendBulkConfirmDialog() {
    const ids = [];
    const fids = [];
    for (let i = 0; i < this.selection.selected.length; i++) {
      const planning = this.selection.selected[i];
      if (PlanningCommons.isPlanningSendable(planning, this.user)) {
        this.chargeOrderService.getWithOrderId(planning.order.id).subscribe(chargeOrders => {
          let expired = false;
          for (let x = 0; x < chargeOrders.length; x++) {
            const chargeOrder = chargeOrders[i];
            if (chargeOrder && chargeOrder.status === ChargeOrder.STATUS_EXPIRED) {
              expired = true;
            }
          }

          if (!expired) {
            ids.push(planning.id);
            fids.push(planning.fid);
          }
        });
      }
    }

    setTimeout(() => {
      if (ids && ids.length > 0) {
        const dialogConfig = new MatDialogConfig();
        dialogConfig.disableClose = false;
        dialogConfig.autoFocus = true;
        dialogConfig.width = '35em';
        dialogConfig.data = {
          entity: CommonUtils.getTranslation(this.translate, 'WORK_ORDER').toLowerCase(),
          verb: CommonUtils.getTranslation(this.translate, 'SEND').toLowerCase(),
          ids: ids,
          fids: fids
        };

        const reference = this.dialog.open(ConfirmActionComponent, dialogConfig);
        reference.afterClosed().subscribe(
          result => {
            if (result) {
              this.updateStatusBulk(ids, fids, Planning.STATUS_SENT);
            }
          }
        );
      } else {
        this.openNotificationDialog(CommonUtils.getTranslation(this.translate, 'NO_ORDERS_TO_SEND'));
      }
    }, 700);

  }

  edit(id: string) {
    this.router.navigate(['/plannings/' + id + '/edit']);
  }

  beforeRemove(id: string, fid: string) {
    const ids: string[] = [];
    const fids: string[] = [];
    ids.push(id);
    fids.push(fid);
    this.openRemoveConfirmDialog(ids, fids);
  }

  beforeSend(id: string, fid: string) {
    this.openSendConfirmDialog(id, fid);
  }

  beforeComplete(id: string, fid: string, status: number) {
    this.openCompleteConfirmDialog(id, fid, status);
  }

  remove(id: string): Observable<any> {
    return new Observable((observer) => {
      this.planningService.delete(id).subscribe(clients => {
        const list: Planning[] = this.dataSource.data;
        list.splice(list.findIndex(ob => ob.id === id), 1);
        this.plannings.splice(this.plannings.findIndex(ob => ob.id === id), 1);
        this.dataSource.data = list;
        this.selection.clear();
        observer.next({status: true});
      }, error => {
        observer.next({status: false, error: error});
      });
    });
  }

  updateStatus(id: string, fid: string, status: number) {
    this.planningService.updateStatus(id, status).subscribe(clients => {
      this.toastr.info('Planning ' + fid + ' change his status to ' + this.mapStatus(status, this.statuses));
      this.getData(this.dateStart, this.dateEnd);
      this.selection.clear();
    }, error => {
      if (!error?.notified) this.toastr.error('Fail to change planning ' + fid + ' status.');
    });
  }

  updateStatusBulk(ids: string[], fids: string[], status: number) {
    this.toastr.info('Planning ' + fids.join(', ') + ' change his status to ' + this.mapStatus(status, this.statuses));
    for (let i = 0; i < ids.length; i++) {
      this.planningService.updateStatus(ids[i], status).subscribe(() => {
      }, () => {
        this.toastr.error('Fail to change planning ' + fids[i] + ' status.');
      });
      if (i === ids.length - 1) {
        this.getData(this.dateStart, this.dateEnd);
        this.selection.clear();
      }
    }
  }

  complete(id: string, fid: string, planningTaskQuantities: any) {
    this.planningService.complete(id, planningTaskQuantities).subscribe(clients => {
      this.toastr.info('Planning ' + fid + ' change his status to ' + this.mapStatus(Planning.STATUS_COMPLETED, this.statuses));
      this.getData(this.dateStart, this.dateEnd);
      this.selection.clear();
    }, error => {
      if (!error?.notified) this.toastr.error('Fail to change planning ' + fid + ' status.');
    });
  }

  openRemoveConfirmDialog(ids: string[], fids: string[]) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '35em';
    dialogConfig.data = {
      entity: CommonUtils.getTranslation(this.translate, 'WORK_ORDER').toLowerCase(),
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
                  this.toastr.success('Planning ' + fids[0] + ' has successfuly been deleted.');
                }
                if (ids.length === 1 && kos) {
                  if (res.error.code) {
                    this.toastr.error(CommonUtils.getTranslation(this.translate, 'ERROR_' + res.error.code));
                    this.updatePlanningStatus(ids[0], Planning.STATUS_PROGRESS);
                  } else {
                    this.toastr.error('Fail deleting planning ' + fids[0] + '.');
                  }
                }
                if (ids.length > 1 && total === ids.length) {
                  this.toastr.warning(oks + ' planning(s) deleted successfully, ' + kos + ' failed.');
                }
              }
            );
          });
        }
      }
    );
  }

  private updatePlanningStatus(id: string, status: number) {
    const index: number = this.plannings.findIndex(planning => planning.id === id);
    if (index != -1) {
      this.plannings[index].status = status;
    }
  }

  openSendConfirmDialog(id: string, fid: string) {
    const planning: Planning = this.plannings.find(p => p.id === id);
    this.chargeOrderService.getWithOrderId(planning.order.id).subscribe(
      chargeOrders => {
        let expired = false;
        const orderIdExpired: string[] = [];
        chargeOrders.forEach(chargeOrder => {
          if (chargeOrder.status === ChargeOrder.STATUS_EXPIRED) {
            expired = true;
            orderIdExpired.push(chargeOrder.fid);
          }
        });

        if (expired) {
          const idsStr: string = orderIdExpired.join(', ');
          this.openNotificationDialog(CommonUtils.getTranslation(this.translate, 'EXPIRES_CANT_SENT', {value1: idsStr}));
        } else {
          const dialogConfig = new MatDialogConfig();
          dialogConfig.disableClose = false;
          dialogConfig.autoFocus = true;
          dialogConfig.width = '35em';
          const ids: string[] = [];
          const fids: string[] = [];
          ids.push(id);
          fids.push(fid);
          dialogConfig.data = {
            entity: CommonUtils.getTranslation(this.translate, 'WORK_ORDER').toLowerCase(),
            verb: CommonUtils.getTranslation(this.translate, 'SEND').toLowerCase(),
            ids: ids,
            fids: fids
          };

          const reference = this.dialog.open(ConfirmActionComponent, dialogConfig);

          reference.afterClosed().subscribe(
            result => {
              if (result) {
                this.updateStatus(id, fid, Planning.STATUS_SENT);
              }
            }
          );
        }
      },
      error => {
        if (!error?.notified) this.toastr.error('Planning has not been created');
      }
    );
  }

  openCompletePlanningWithIncidenceDialog(id: string, fid: string) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.data = {
      planningId: id,
      planningFid: fid
    };

    const reference = this.dialog.open(CompletePlanningComponent, dialogConfig);

    reference.afterClosed().subscribe(
      result => {
        if (result) {
          const incidence = {
            id: undefined,
            fid: undefined,
            notes: result.details,
            planningTask: {id: result.planningTaskId}
          };
          this.planningTaskIncidenceService.add(incidence).subscribe(
            incidence => {
              this.toastr.success('Incidence ' + incidence.fid + ' created successfully');
              this.getData(this.dateStart, this.dateEnd);
            },
            error => {
              if (!error?.notified) this.toastr.error('Incidence has not been created');
            }
          );
        }
      }
    );
  }

  openCompleteConfirmDialog(id: string, fid: string, status: number) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.data = {
      planningId: id,
      planningFid: fid,
      planningStatus: status
    };

    const reference = this.dialog.open(ConfirmPlanningQuantitiesComponent, dialogConfig);

    reference.afterClosed().subscribe(
      result => {
        if (result) {
          this.complete(id, fid, result);
        }
      }
    );
  }

  goToPlanningTasks(id: any) {
    const planning: Planning = this.plannings.find(p => p.id === id);
    this.router.navigate(['/tasks/' + id], {queryParams: {fid: planning.fid}});
  }

  printClient(c: OrderClient): string {
    return '• ' + c.client.name + ' - ' + c.location.name;
  }

  formatProductOfOrder(product: OrderProduct): string {
    return product.product.name + ' (' + product.quantity + ' L)';
  }

  openNotificationDialog(text: string) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '35em';
    dialogConfig.data = {
      text: text,
      needUserDecision: false
    };

    // simply shows the notification, don't wait any result
    this.dialog.open(NotificationComponent, dialogConfig);
  }

  private exportCSV() {
    const options = {
      showLabels: false,
      useBom: false,
      nullToEmptyString: true,
      fieldSeparator: ';',
      decimalseparator: ',',
      headers: [
        'ID',
        CommonUtils.getTranslation(this.translate, 'DRIVER'),
        CommonUtils.getTranslation(this.translate, 'ORDER'),
        CommonUtils.getTranslation(this.translate, 'CHARGE_ORDERS'),
        CommonUtils.getTranslation(this.translate, 'PROVIDERS'),
        CommonUtils.getTranslation(this.translate, 'TERMINALS'),
        CommonUtils.getTranslation(this.translate, 'CLIENT'),
        CommonUtils.getTranslation(this.translate, 'LOCATION'),
        CommonUtils.getTranslation(this.translate, 'HOSE_TYPE'),
        CommonUtils.getTranslation(this.translate, 'PRODUCT'),
        CommonUtils.getTranslation(this.translate, 'LITERS'),
        CommonUtils.getTranslation(this.translate, 'PRICE'),
        CommonUtils.getTranslation(this.translate, 'NOTES'),
        CommonUtils.getTranslation(this.translate, 'DATE_START'),
        CommonUtils.getTranslation(this.translate, 'DATE_END'),
        CommonUtils.getTranslation(this.translate, 'TASKS'),
        CommonUtils.getTranslation(this.translate, 'STATUS')
      ]
    };

    const data = [];
    const set: Planning[] = this.selection.hasValue() ? this.selection.selected : this.plannings;

    set.forEach(item => {

      (item.order?.clients || []).forEach(orderClient => {
        if (!item.order.chargeOrders || item.order.chargeOrders.length === 0) {
          (orderClient.products || []).forEach(product => {
            data.push(
              {
                id: item.fid,
                driver: item.user.name + ' ' + item.user.surname,
                order: item.order.fid,
                chargeOrders: Constants.DEFAULT_NO_VALUE_STRING,
                providers: Constants.DEFAULT_NO_VALUE_STRING,
                terminals: Constants.DEFAULT_NO_VALUE_STRING,
                client: orderClient.client?.name,
                location: orderClient.location?.name,
                locationHoseType: orderClient.location.hoseType ? orderClient.location.hoseType : Constants.DEFAULT_NO_VALUE_STRING,
                product: product.product?.name,
                liters: product.quantity,
                price: Constants.DEFAULT_NO_VALUE_STRING,
                notes: item.notes,
                dateStart: format(item.tsStart, 'DD/MM/YYYY HH:mm:ss'),
                dateEnd: format(item.tsEnd, 'DD/MM/YYYY HH:mm:ss'),
                tasks: item.planningTasks ? item.planningTasks.length : 0,
                status: this.mapStatus(item.status, this.statuses)
              }
            );
          });
        } else if (item.order.chargeOrders.length === 1) {
          (orderClient.products || []).forEach(product => {
            const cop: ChargeOrderProduct = this.findMatchedChargeOrderProductInOrderProduct(item.order.chargeOrders[0], product);
            data.push(
              {
                id: item.fid,
                driver: item.user.name + ' ' + item.user.surname,
                order: item.order.fid,
                chargeOrders: item.order.chargeOrders[0].code,
                providers: item.order.chargeOrders[0].provider?.name,
                terminals: item.order.chargeOrders[0].terminal?.name,
                client: orderClient.client?.name,
                location: orderClient.location?.name,
                locationHoseType: orderClient.location.hoseType ? orderClient.location.hoseType : Constants.DEFAULT_NO_VALUE_STRING,
                product: product.product?.name,
                liters: product.quantity,
                price: cop ? cop.price : Constants.DEFAULT_NO_VALUE_STRING,
                notes: item.notes,
                dateStart: format(item.tsStart, 'DD/MM/YYYY HH:mm:ss'),
                dateEnd: format(item.tsEnd, 'DD/MM/YYYY HH:mm:ss'),
                tasks: item.planningTasks ? item.planningTasks.length : 0,
                status: this.mapStatus(item.status, this.statuses)
              }
            );
          });
        } else {
          item.order.chargeOrders.forEach((co, index) => {
            (orderClient.products || []).forEach(product => {
              // let co: ChargeOrderAdapter = this.findChargeOrder(item.order.chargeOrders, product);
              const cop: ChargeOrderProduct = this.findMatchedChargeOrderProductInOrderProduct(co, product);
              if (!cop) {
                return;
              } // continue

              data.push(
                {
                  id: item.fid,
                  driver: item.user.name + ' ' + item.user.surname,
                  order: item.order.fid,
                  chargeOrders: co ? co.code : Constants.DEFAULT_NO_VALUE_STRING,
                  providers: co && co.provider ? co.provider?.name : Constants.DEFAULT_NO_VALUE_STRING,
                  terminals: co && co.terminal ? co.terminal?.name : Constants.DEFAULT_NO_VALUE_STRING,
                  client: orderClient.client?.name,
                  location: orderClient.location?.name,
                  locationHoseType: orderClient.location.hoseType ? orderClient.location.hoseType : Constants.DEFAULT_NO_VALUE_STRING,
                  product: product.product?.name,
                  liters: product.quantity,
                  price: cop ? cop.price : Constants.DEFAULT_NO_VALUE_STRING,
                  notes: item.notes,
                  dateStart: format(item.tsStart, 'DD/MM/YYYY HH:mm:ss'),
                  dateEnd: format(item.tsEnd, 'DD/MM/YYYY HH:mm:ss'),
                  tasks: item.planningTasks ? item.planningTasks.length : 0,
                  status: this.mapStatus(item.status, this.statuses)
                }
              );
            });
          });

          // item.order.chargeOrders.forEach((co, index) =>{
          //
          // });
        }
      });
    });

    const exported = new Set(data.map(row => row.id));
    set.filter(item => !exported.has(item.fid)).forEach(item => {
      const fields: Record<number, unknown> = {0: item.fid, 1: [item.user?.name, item.user?.surname].filter(Boolean).join(' '), 2: item.order?.fid, 12: item.notes, 16: this.mapStatus(item.status, this.statuses)};
      data.push(Object.fromEntries(options.headers.map((_, index) => [index === 0 ? 'id' : 'column' + index, fields[index] ?? ''])));
    });

    downloadCsv(data, CommonUtils.getTranslation(this.translate, 'WORK_ORDERS') + '-' + CommonUtils.formatDateTime_forExport(new Date()), options);
  }

  private findChargeOrder(chargeOrders: ChargeOrderAdapter[], product: OrderProduct): ChargeOrderAdapter {
    let res: ChargeOrderAdapter;

    const matchedChargeOrderProductId_csv: string[] = (product.matchedChargeOrderProductId_csv || '').split(',');
    if (!matchedChargeOrderProductId_csv || matchedChargeOrderProductId_csv.length === 0) {
      return res;
    }

    matchedChargeOrderProductId_csv.forEach(match => {
      chargeOrders.forEach(co => {
        co.products.forEach(cop => {
          if (match === cop.id) {
            res = co;
          }
        });
      });
    });
    return res;
  }

  private findMatchedChargeOrderProductInOrderProduct(chargeOrder: ChargeOrderAdapter, product: OrderProduct): ChargeOrderProduct {
    let res: ChargeOrderProduct;

    const matchedChargeOrderProductId_csv: string[] = (product.matchedChargeOrderProductId_csv || '').split(',');
    if (!matchedChargeOrderProductId_csv || matchedChargeOrderProductId_csv.length === 0) {
      return res;
    }

    matchedChargeOrderProductId_csv.forEach(match => {
      chargeOrder.products.forEach(cop => {
        if (match === cop.id) {
          res = cop;
        }
      });
    });
    return res;
  }

  editPriority(planning) {
    this.planningService.getPlanningListForDriverAndDate({driverId: planning.user.id, date: planning.tsStart}).subscribe(
      res => {
        if (res && res.length === 0) {
          this.toastr.warning('No work orders to prioritize for ' + planning.user.name + ' '
            + planning.user.surname + ' at ' + format(planning.tsStart, 'DD/MM/YYYY'));
          return;
        }
        if (res && res.length === 1) {
          this.toastr.warning('There is only one work order for ' + planning.user.name + ' '
            + planning.user.surname + ' at ' + format(planning.tsStart, 'DD/MM/YYYY') + '. Cannot update priority.');
          return;
        }

        const dialogConfig = new MatDialogConfig();
        dialogConfig.disableClose = false;
        dialogConfig.autoFocus = true;
        dialogConfig.width = '95em';

        dialogConfig.data = {
          planning: planning,
          planningForUserAndDate: res
        };

        const reference = this.dialog.open(EditPlanningPriorityComponent, dialogConfig);

        reference.afterClosed().subscribe(
          result => {
            if (result && result.status) {
              this.planningService.updatePlanningsPriority(this.evalPlanningsPriorities(result.planningPriorities)).subscribe(
                planningList => {
                  planningList.forEach(p => {
                    const i: number = this.plannings.findIndex(planning => planning.id === p.id);
                    if (i != -1) {
                      this.plannings[i].priority = p.priority;
                    }
                  });
                  if (this.dataTable.isSorted('priority')) {
                    this.dataTable.sortSingle();
                  }
                  this.toastr.success('Priorities updated succesfully');
                }, error1 => {
                  this.toastr.error('Fail updating planning priorities');
                }
              );
            }
          }
        );
      });
  }

  private evalPlanningsPriorities(planningPriority: Planning[]): Planning[] {
    const resPlanningPriority: Planning[] = [];
    planningPriority.forEach((p, index) => {
      p.priority = index;
      p.order.chargeOrders = [];
      // p.order.clients = [];
      resPlanningPriority.push(p);
    });

    return resPlanningPriority;
  }

}
