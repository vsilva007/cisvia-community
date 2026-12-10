import {Component, OnInit, ViewChild} from '@angular/core';
import {AuthorizationService} from '../../../services/authorization.service';
import {forkJoin} from 'rxjs';
import {Observable} from 'rxjs';
import {Product} from '../../../model/product.model';
import {ClientService} from '../../../services/client.service';
import {FilterSessionService} from '../../../services/filter-session.service';
import {Constants} from '../../../common/constants';
import {ProductService} from '../../../services/product.service';
import {TranslateService} from '@ngx-translate/core';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatTableDataSource} from '@angular/material/table';
import {Client} from '../../../model/client.model';
import {downloadCsv} from '../../../common/csv-export';
import {ActivatedRoute, Router} from '@angular/router';
import {SelectionModel} from '@angular/cdk/collections';
import {ViewOrderClientComponent} from '../../../dialog/view-order-client/view-order-client.component';
import {Status} from '../../../model/status.model';
import {OrderProduct} from '../../../model/orderProduct.model';
import {Table} from 'primeng/table';
import {StatusService} from '../../../services/status.service';
import {OrderService} from '../../../services/order.service';
import {LocationService} from '../../../services/location.service';
import {Order} from '../../../model/order.model';
import {CommonUtils} from '../../../common/common.utils';
import {Location} from '../../../model/location.model';
import {User} from '../../../model/user.model';
import {ToastrService} from 'ngx-toastr';
import {OrderClient} from '../../../model/orderClient.model';
import {ConfirmActionComponent} from '../../../dialog/confirm-action/confirm-action.component';
import {addDays, differenceInDays, format, isAfter, isBefore, isSameDay, isSameMonth, isSameYear, subDays} from 'date-fns-legacy';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';

@Component({
  standalone: false,
  selector: 'app-order-history-list',
  templateUrl: './order-history-list.component.html',
  styleUrls: ['./order-history-list.component.css']
})
export class OrderHistoryListComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  _order = Order;
  public user: User;

  public form: UntypedFormGroup;
  public errors = {
    date: {error: false, errorTag: ''}
  };
  dateFormat = format;
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  formatDateTime = CommonUtils.formatDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;

  dataSource: MatTableDataSource<Order> = new MatTableDataSource<Order>();
  selection = new SelectionModel<Order>(true, []);
  orders: Order[] = [];
  clients: Client[];
  locations: Location[];
  products: Product[];
  filteredOrders_last: string = null;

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
    private route: ActivatedRoute, private router: Router,
    private formBuilder: UntypedFormBuilder,
    private orderService: OrderService,
    private statusService: StatusService,
    private clientService: ClientService,
    private locationService: LocationService,
    private productService: ProductService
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
    this.filteredOrders_last = filterValue;
    this.filterSessionService.setOrderFilter(filterValue);
  }

  private filterData(filter: string) {
    setTimeout(() => {
      const multiFilter: string[] = filter.split('+');
      let filterArray: any[] = new Array(multiFilter.length);

      multiFilter.forEach((filterValue, index) => {
        let res: Order[] = [];
        filterValue = filterValue.trim();

        this.orders.forEach(order => {
          if (filterValue.startsWith('>') || filterValue.startsWith('<') || filterValue.startsWith('!')) {
            const operator: string = filterValue.charAt(0);
            const operands: string[] = filterValue.substring(1, filterValue.length).split('/');
            const today = CommonUtils.getStartOfDate(operands[0], operands[1], operands[2]);

            if (operator.includes('>') && isAfter(new Date(order.date), today)) {
              res.push(order);
            } else if (operator.includes('<') && isBefore(new Date(order.date), today)) {
              res.push(order);
            } else if (operator.includes('!') &&
              !(isSameDay(new Date(order.date), today)
                && isSameMonth(new Date(order.date), today)
                && isSameYear(new Date(order.date), today))) {
              res.push(order);
            }

          } else if (order.fid && order.fid.toLowerCase().includes(filterValue)) {
            res.push(order);
          } else if (order.terminal && order.terminal.name.toLowerCase().includes(filterValue)) {
            res.push(order);
          } else if (order.cae && order.cae.name.toLowerCase().includes(filterValue)) {
            res.push(order);
          } else if (this.mapStatus(order.status, this.statuses).includes(filterValue)) {
            res.push(order);
          } else if (this.formatDateTime(new Date(order.date)).includes(filterValue)) {
            res.push(order);
          } else {
            order.clients.some(client => {
              if (client.client.name.toLowerCase().includes(filterValue)) {
                res.push(order);
                return true;
              } else if (client.location.name.toLowerCase().includes(filterValue)) {
                res.push(order);
                return true;
              } else {
                client.products.some(product => {
                  if (product.product.name.toLowerCase().includes(filterValue)) {
                    res.push(order);
                    return true;
                  } else if (product.quantity.toString().includes(filterValue)) {
                    res.push(order);
                    return true;
                  }
                });
              }
            });
          }
        });
        filterArray[index] = res;
        res = null;
      });

      let filterResult: Order[] = this.orders.slice();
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
    this.filteredOrders_last = this.filterSessionService.getOrderFilter();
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
      this.orderService.getHistoryForUser({userId: this.user.id, start: dateStart, end: dateEnd}).subscribe(res => {
        this.orders = res;
        this.dataSource.data = this.orders;
        if (this.filteredOrders_last) {
          this.applyFilter(this.filteredOrders_last, 'Enter');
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
      this.statusService.get('order'),
      this.orderService.getHistoryForUser({userId: this.user.id, start: dateStart, end: dateEnd}),
      this.clientService.getForUser({userId: this.user.id}),
      this.locationService.getForUser({userId: this.user.id}),
      this.productService.get()
    ).subscribe(data => {
      this.statuses = data[0];
      this.orders = data[1];
      this.dataSource.data = this.orders;
      if (this.filteredOrders_last) {
        this.applyFilter(this.filteredOrders_last, 'Enter');
      }
      this.loading = false;
      this.clients = data[2];
      this.locations = data[3];
      this.products = data[4];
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
        if (this.selection.isSelected(row)) {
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
    this.router.navigate(['/orders/' + id + '/view']);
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
      this.orderService.dehistorize(id).subscribe(res => {
        const list: Order[] = this.dataSource.data;
        list.splice(list.findIndex(ob => ob.id === id), 1);
        this.orders.splice(this.orders.findIndex(ob => ob.id === id), 1);
        this.dataSource.data = list;
        this.selection.clear();
        observer.next(true);
      }, error => {
        observer.next(false);
      });
    });
  }

  openDehistorizeConfirmDialog(ids: string[], fids: string[]) {
    const entity: string = CommonUtils.getTranslation(this.translate, 'ORDER');
    const verb: string = CommonUtils.getTranslation(this.translate, 'DEHISTORY');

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
            this.dehistorize(id).subscribe(
              res => {
                if (res) {
                  oks++;
                  total++;
                } else {
                  kos++;
                  total++;
                }
                if (ids.length === 1 && oks) {
                  this.toastr.success('Order ' + fids[0] + ' has successfuly been dehistorized.');
                }
                if (ids.length > 1 && total === ids.length) {
                  this.toastr.warning(oks + ' order(s) dehistorized successfully, ' + kos + ' failed.');
                }
              }
            );
          });
        }
      }
    );
  }

  printClient(c: OrderClient): string {
    return '• ' + c.client.name + ' - ' + c.location.name;
  }

  formatProductOfOrder(product: OrderProduct): string {
    return product.product.name + ' (' + product.quantity + ' L)';
  }

  formatPendingQuantityProductOfOrder(product: OrderProduct): string {
    return CommonUtils.getTranslation(this.translate, 'PENDING') + '(' + (product.quantity - product.matchedQuantity) + ')';
  }

  showClientsInformation(order: Order) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '100em';
    dialogConfig.data = {
      order: order,
      clients: this.clients,
      locations: this.locations,
      products: this.products
    };

    this.dialog.open(ViewOrderClientComponent, dialogConfig);
  }

  private exportCSV() {
    const options = {
      showLabels: false,
      useBom: false,
      nullToEmptyString: true,
      fieldSeparator: ';',
      headers: [
        'ID',
        CommonUtils.getTranslation(this.translate, 'CLIENT'),
        CommonUtils.getTranslation(this.translate, 'LOCATION'),
        CommonUtils.getTranslation(this.translate, 'PRODUCT'),
        CommonUtils.getTranslation(this.translate, 'LITERS'),
        CommonUtils.getTranslation(this.translate, 'QUANTITY_SHIPPED'),
        CommonUtils.getTranslation(this.translate, 'QUANTITY_UNLOAD'),
        CommonUtils.getTranslation(this.translate, 'QUANTITY_CONFIRMED'),
        CommonUtils.getTranslation(this.translate, 'TERMINAL'),
        CommonUtils.getTranslation(this.translate, 'CAE'),
        CommonUtils.getTranslation(this.translate, 'DATE'),
        CommonUtils.getTranslation(this.translate, 'DATE_FROM'),
        CommonUtils.getTranslation(this.translate, 'DATE_TO'),
        CommonUtils.getTranslation(this.translate, 'STATUS')
      ]
    };

    const data = [];
    this.dataSource.data.forEach(item => {
      item.clients.forEach(orderClient => {
        orderClient.products.forEach(product => {
          data.push(
            {
              id: item.fid,
              client: orderClient.client.name,
              location: orderClient.location.name,
              product: product.product.name,
              liters: product.quantity,
              shipped: product.shippedQuantity !== -1 ? product.shippedQuantity : Constants.DEFAULT_NO_VALUE_STRING,
              unload: product.unloadedQuantity !== -1 ? product.unloadedQuantity : Constants.DEFAULT_NO_VALUE_STRING,
              confirmed: product.confirmedQuantity !== -1 ? product.confirmedQuantity : Constants.DEFAULT_NO_VALUE_STRING,
              terminal: item.terminal ? item.terminal.name : Constants.DEFAULT_NO_VALUE_STRING,
              cae: item.cae ? item.cae.name : Constants.DEFAULT_NO_VALUE_STRING,
              date: format(item.date, 'DD/MM/YYYY'),
              dateFrom: format(item.dateFrom, 'HH:mm:ss'),
              dateTo: format(item.dateTo, 'HH:mm:ss'),
              status: this.mapStatus(item.status, this.statuses)
            }
          );
        });
      });
    });


    downloadCsv(data, CommonUtils.getTranslation(this.translate, 'ORDERS_HISTORY') + '-' + CommonUtils.formatDateTime_forExport(new Date()), options);
  }

}
