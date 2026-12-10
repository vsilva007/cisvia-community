import {Component, OnInit, ViewChild} from '@angular/core';
import {AuthorizationService} from '../../../services/authorization.service';
import {forkJoin} from 'rxjs';
import {Observable} from 'rxjs';
import {Planning} from '../../../model/planning.model';
import {PlanningCommons} from '../../planning/planning.common';
import {FilterSessionService} from '../../../services/filter-session.service';
import {Constants} from '../../../common/constants';
import {TranslateService} from '@ngx-translate/core';
import {PlanningTaskIncidenceService} from '../../../services/planningTaskIncidence.service';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort} from '@angular/material/sort';
import {MatTableDataSource} from '@angular/material/table';
import {downloadCsv} from '../../../common/csv-export';
import {ActivatedRoute, Router} from '@angular/router';
import {SelectionModel} from '@angular/cdk/collections';
import {Status} from '../../../model/status.model';
import {OrderProduct} from '../../../model/orderProduct.model';
import {Table} from 'primeng/table';
import {StatusService} from '../../../services/status.service';
import {PlanningService} from '../../../services/planning.service';
import {CommonUtils} from '../../../common/common.utils';
import {User} from '../../../model/user.model';
import {ToastrService} from 'ngx-toastr';
import {OrderClient} from '../../../model/orderClient.model';
import {ConfirmActionComponent} from '../../../dialog/confirm-action/confirm-action.component';
import {addDays, differenceInDays, format, isAfter, isBefore, isSameDay, isSameMonth, isSameYear, subDays} from 'date-fns-legacy';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ChargeOrderAdapter} from '../../../model/chargeOrderAdapter.model';

@Component({
  standalone: false,
  selector: 'app-planning-history-list',
  templateUrl: './planning-history-list.component.html',
  styleUrls: ['./planning-history-list.component.css']
})
export class PlanningHistoryListComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  isPlanningHistoryDeletable = PlanningCommons.isPlanningHistoryDeletable;
  constants = Constants;
  public user: User;

  public form: UntypedFormGroup;
  public errors = {
    date: {error: false, errorTag: ''}
  };
  dateFormat = format;
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  formatTimestampToDateTimeAndSplitPageBreak = CommonUtils.formatTimestampToDateTimeAndSplitPageBreak;
  formatDateTime = CommonUtils.formatDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;

  dataSource: MatTableDataSource<Planning> = new MatTableDataSource<Planning>();
  selection = new SelectionModel<Planning>(true, []);
  plannings: Planning[] = [];
  filteredPlannings_last: string = null;

  statuses: Status[];

  loading = true;

  @ViewChild('dataTable', { static: false }) dataTable: Table;
  @ViewChild('owlDate', { static: true }) owlDate;
  dateStart: Date;
  dateEnd: Date;


  constructor(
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
    private statusService: StatusService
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
          } else if (planning.order && planning.order.fid.toLowerCase().includes(filterValue)) {
            res.push(planning);
          } else if (planning.notes && planning.notes.toLowerCase().includes(filterValue)) {
            res.push(planning);
          } else if (this.formatDateTime(new Date(planning.tsStart)).includes(filterValue)) {
            res.push(planning);
          } else if (this.formatDateTime(new Date(planning.tsEnd)).includes(filterValue)) {
            res.push(planning);
          } else if (this.mapStatus(planning.status, this.statuses).includes(filterValue)) {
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

      this.dataSource.data = filterResult;
      if (this.dataSource.data.length > 0) {
        this.dataTable.first = 0;
      }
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
    const date = new Date();
    const dateStart = subDays(date, 29);
    const dateEnd = addDays(date, 2);
    this.setDates(dateStart, dateEnd);
    this.initErrors();
    this.getData(dateStart, dateEnd);
  }

  private setDates(dateStart, dateEnd) {
    this.form.controls['date'].setValue([dateStart, dateEnd]);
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
      this.loading = true;
      this.planningService.getHistoryForUser({userId: this.user.id, start: dateStart, end: dateEnd}).subscribe(res => {
        this.plannings = res;
        this.dataSource.data = this.plannings;
        if (this.filteredPlannings_last) {
          this.applyFilter(this.filteredPlannings_last, 'Enter');
        }
        this.loading = false;
      });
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
      this.planningService.getHistoryForUser({userId: this.user.id, start: dateStart, end: dateEnd})
    ).subscribe(data => {
      this.statuses = data[0];
      this.plannings = data[1];
      this.dataSource.data = this.plannings.slice();
      if (this.filteredPlannings_last) {
        this.applyFilter(this.filteredPlannings_last, 'Enter');
      }
      this.loading = false;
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
    if (event.value.includes('dehistorize')) {
      const ids: string[] = [];
      const fids: string[] = [];
      this.dataSource.data.forEach((row, index) => {
        if (this.selection.isSelected(row) && PlanningCommons.isPlanningHistoryDeletable(row, this.user)) {
          ids.push(row.id);
          fids.push(row.fid);
        }
      });
      if (ids.length === 0) {
        this.toastr.warning('No elements can be dehistorized');
        return;
      }
      this.openDehistorizeConfirmDialog(ids, fids);
    }
    if (event.value.includes('export')) {
      this.exportCSV();
    }
    if (event.value.includes('refresh')) {
      this.confirm();
    }
  }

  view(id: string) {
    this.router.navigate(['/plannings/' + id + '/view']);
  }

  beforeDehistorize(id: string, fid: string) {
    const ids: string[] = [];
    const fids: string[] = [];
    ids.push(id);
    fids.push(fid);
    this.openDehistorizeConfirmDialog(ids, fids);
  }

  dehistorize(id: string): Observable<any> {
    return new Observable((observer) => {
      this.planningService.dehistorize(id).subscribe(res => {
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

  openDehistorizeConfirmDialog(ids: string[], fids: string[]) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '35em';
    dialogConfig.data = {
      entity: CommonUtils.getTranslation(this.translate, 'WORK_ORDER').toLowerCase(),
      verb: CommonUtils.getTranslation(this.translate, 'DEHISTORY'),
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
            this.dehistorize(id).subscribe(
              res => {
                if (res.status) {
                  oks++;
                  total++;
                } else {
                  kos++;
                  total++;
                }
                if (ids.length === 1 && oks) {
                  this.toastr.success('Planning ' + fids[0] + ' has successfuly been dehistorized.');
                }
                if (ids.length === 1 && kos) {
                  if (res.error.code) {
                    this.toastr.error(CommonUtils.getTranslation(this.translate, 'ERROR_' + res.error.code));
                  } else {
                    this.toastr.error('Fail dehistorizing planning ' + fids[0] + '.');
                  }
                }
                if (ids.length > 1 && total === ids.length) {
                  this.toastr.warning(oks + ' planning(s) dehistorized successfully, ' + kos + ' failed.');
                }
              }
            );
          });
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

  private exportCSV() {
    const options = {
      showLabels: false,
      useBom: false,
      nullToEmptyString: true,
      fieldSeparator: ';',
      headers: [
        'ID',
        CommonUtils.getTranslation(this.translate, 'DRIVER'),
        CommonUtils.getTranslation(this.translate, 'ORDER'),
        CommonUtils.getTranslation(this.translate, 'CHARGE_ORDERS'),
        CommonUtils.getTranslation(this.translate, 'TERMINALS'),
        CommonUtils.getTranslation(this.translate, 'CLIENT'),
        CommonUtils.getTranslation(this.translate, 'LOCATION'),
        CommonUtils.getTranslation(this.translate, 'PRODUCT'),
        CommonUtils.getTranslation(this.translate, 'LITERS'),
        CommonUtils.getTranslation(this.translate, 'NOTES'),
        CommonUtils.getTranslation(this.translate, 'DATE_START'),
        CommonUtils.getTranslation(this.translate, 'DATE_END'),
        CommonUtils.getTranslation(this.translate, 'TASKS'),
        CommonUtils.getTranslation(this.translate, 'STATUS')
      ]
    };

    const data = [];
    this.dataSource.data.forEach(item => {
      item.order.clients.forEach(orderClient => {
        if (!item.order.chargeOrders || item.order.chargeOrders.length === 0) {
          orderClient.products.forEach(product => {
            data.push(
              {
                id: item.fid,
                driver: item.user.name + ' ' + item.user.surname,
                order: item.order.fid,
                chargeOrders: Constants.DEFAULT_NO_VALUE_STRING,
                terminals: Constants.DEFAULT_NO_VALUE_STRING,
                client: orderClient.client.name,
                location: orderClient.location.name,
                product: product.product.name,
                liters: product.quantity,
                notes: item.notes,
                dateStart: format(item.tsStart, 'DD/MM/YYYY HH:mm:ss'),
                dateEnd: format(item.tsEnd, 'DD/MM/YYYY HH:mm:ss'),
                tasks: item.planningTasks ? item.planningTasks.length : 0,
                status: this.mapStatus(item.status, this.statuses)
              }
            );
          });
        } else if (item.order.chargeOrders.length === 1) {
          orderClient.products.forEach(product => {
            data.push(
              {
                id: item.fid,
                driver: item.user.name + ' ' + item.user.surname,
                order: item.order.fid,
                chargeOrders: item.order.chargeOrders[0].code,
                terminals: item.order.chargeOrders[0].terminal.name,
                client: orderClient.client.name,
                location: orderClient.location.name,
                product: product.product.name,
                liters: product.quantity,
                notes: item.notes,
                dateStart: format(item.tsStart, 'DD/MM/YYYY HH:mm:ss'),
                dateEnd: format(item.tsEnd, 'DD/MM/YYYY HH:mm:ss'),
                tasks: item.planningTasks ? item.planningTasks.length : 0,
                status: this.mapStatus(item.status, this.statuses)
              }
            );
          });
        } else {
          orderClient.products.forEach(product => {
            const co: ChargeOrderAdapter = this.findChargeOrder(item.order.chargeOrders, product);
            data.push(
              {
                id: item.fid,
                driver: item.user.name + ' ' + item.user.surname,
                order: item.order.fid,
                chargeOrders: co ? co.code : Constants.DEFAULT_NO_VALUE_STRING,
                terminals: co && co.terminal ? co.terminal.name : Constants.DEFAULT_NO_VALUE_STRING,
                client: orderClient.client.name,
                location: orderClient.location.name,
                product: product.product.name,
                liters: product.quantity,
                notes: item.notes,
                dateStart: format(item.tsStart, 'DD/MM/YYYY HH:mm:ss'),
                dateEnd: format(item.tsEnd, 'DD/MM/YYYY HH:mm:ss'),
                tasks: item.planningTasks ? item.planningTasks.length : 0,
                status: this.mapStatus(item.status, this.statuses)
              }
            );
          });

          item.order.chargeOrders.forEach((co, index) => {

          });
        }
      });
    });

    downloadCsv(data, CommonUtils.getTranslation(this.translate, 'WORK_ORDERS') + '-' + CommonUtils.formatDateTime_forExport(new Date()), options);
  }

  private findChargeOrder(chargeOrders: ChargeOrderAdapter[], product: OrderProduct): ChargeOrderAdapter {
    let res: ChargeOrderAdapter;

    const matchedChargeOrderProductId_csv: string[] = product.matchedChargeOrderProductId_csv.split(',');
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
}
