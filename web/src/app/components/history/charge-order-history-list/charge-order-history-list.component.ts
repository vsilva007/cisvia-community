import {ChangeDetectorRef, Component, OnInit, ViewChild} from '@angular/core';
import {AuthorizationService} from '../../../services/authorization.service';
import {forkJoin} from 'rxjs';
import {Observable} from 'rxjs';
import {ViewOrderProductComponent} from '../../../dialog/view-order-product/view-order-product.component';
import {FilterSessionService} from '../../../services/filter-session.service';
import {Constants} from '../../../common/constants';
import {ChargeOrderService} from '../../../services/charge-order.service';
import {TranslateService} from '@ngx-translate/core';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatTableDataSource} from '@angular/material/table';
import {downloadCsv} from '../../../common/csv-export';
import {ActivatedRoute, Router} from '@angular/router';
import {SelectionModel} from '@angular/cdk/collections';
import {Status} from '../../../model/status.model';
import {OrderProduct} from '../../../model/orderProduct.model';
import {Table} from 'primeng/table';
import {StatusService} from '../../../services/status.service';
import {Order} from '../../../model/order.model';
import {CommonUtils} from '../../../common/common.utils';
import {ChargeOrderProduct} from '../../../model/chargeOrderProduct.model';
import {ChargeOrder} from '../../../model/chargeOrder.model';
import {User} from '../../../model/user.model';
import {ToastrService} from 'ngx-toastr';
import {OrderClient} from '../../../model/orderClient.model';
import {ConfirmActionComponent} from '../../../dialog/confirm-action/confirm-action.component';
import {addDays, differenceInDays, format, isAfter, isBefore, isSameDay, isSameMonth, isSameYear, subDays} from 'date-fns-legacy';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';

@Component({
  standalone: false,
  selector: 'app-charge-order-history-list',
  templateUrl: './charge-order-history-list.component.html',
  styleUrls: ['./charge-order-history-list.component.css']
})
export class ChargeOrderHistoryListComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;

  public form: UntypedFormGroup;
  public errors = {
    date: {error: false, errorTag: ''}
  };
  dateFormat = format;
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  formatTimestampToDateTimeAndSplitPageBreask = CommonUtils.formatTimestampToDateTimeAndSplitPageBreak;
  formatDateTime = CommonUtils.formatDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;

  dataSource: MatTableDataSource<ChargeOrder> = new MatTableDataSource<ChargeOrder>();
  selection = new SelectionModel<ChargeOrder>(true, []);
  chargeOrders: ChargeOrder[] = [];
  filteredChargeOrders_last: string = null;

  statuses: Status[];

  loading = true;
  @ViewChild('dataTable', { static: false }) dataTable: Table;
  minDate: Date;
  @ViewChild('owlDate', { static: true }) owlDate;
  dateStart: Date;
  dateEnd: Date;


  constructor(
    private translate: TranslateService,
    private filterSessionService: FilterSessionService,
    private changeDetectorRefs: ChangeDetectorRef,
    private authorizationService: AuthorizationService,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private route: ActivatedRoute, private router: Router,
    private formBuilder: UntypedFormBuilder,
    private chargeOrderService: ChargeOrderService,
    private statusService: StatusService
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
    this.filteredChargeOrders_last = filterValue;
    this.filterSessionService.setChargeOrderFilter(filterValue);
  }

  private filterData(filter: string) {
    setTimeout(() => {
      const multiFilter: string[] = filter.split('+');
      let filterArray: any[] = new Array(multiFilter.length);

      multiFilter.forEach((filterValue, index) => {
        let res: ChargeOrder[] = [];
        filterValue = filterValue.trim();

        this.chargeOrders.forEach(chargeOrder => {
          if (filterValue.startsWith('>') || filterValue.startsWith('<') || filterValue.startsWith('!')) {
            const operator: string = filterValue.charAt(0);
            const operands: string[] = filterValue.substring(1, filterValue.length).split('/');
            const today = CommonUtils.getStartOfDate(operands[0], operands[1], operands[2]);

            if (operator.includes('>') && isAfter(new Date(chargeOrder.expiration), today)) {
              res.push(chargeOrder);
            } else if (operator.includes('<') && isBefore(new Date(chargeOrder.expiration), today)) {
              res.push(chargeOrder);
            } else if (operator.includes('!') &&
              !(isSameDay(new Date(chargeOrder.expiration), today)
                && isSameMonth(new Date(chargeOrder.expiration), today)
                && isSameYear(new Date(chargeOrder.expiration), today))) {
              res.push(chargeOrder);
            }

          } else if (chargeOrder.fid && chargeOrder.fid.toLowerCase().includes(filterValue)) {
            res.push(chargeOrder);
          } else if (chargeOrder.code && chargeOrder.code.toLowerCase().includes(filterValue)) {
            res.push(chargeOrder);
          } else if (chargeOrder.terminal && chargeOrder.terminal.name.toLowerCase().includes(filterValue)) {
            res.push(chargeOrder);
          } else if (chargeOrder.cae && chargeOrder.cae.name.toLowerCase().includes(filterValue)) {
            res.push(chargeOrder);
          } else if (chargeOrder.provider && chargeOrder.provider.name.toLowerCase().includes(filterValue)) {
            res.push(chargeOrder);
          } else if (this.mapStatus(chargeOrder.status, this.statuses).includes(filterValue)) {
            res.push(chargeOrder);
          } else if (this.formatDateTime(new Date(chargeOrder.expiration)).includes(filterValue)) {
            res.push(chargeOrder);
          } else if (this.formatDateTime(new Date(chargeOrder.created)).includes(filterValue)) {
            res.push(chargeOrder);
          } else if (chargeOrder.order.fid && chargeOrder.order.fid.toLowerCase().includes(filterValue)) {
            res.push(chargeOrder);
          } else {
            if (chargeOrder.order.clients) {
              chargeOrder.order.clients.some(client => {
                if (client.client.name.toLowerCase().includes(filterValue)) {
                  res.push(chargeOrder);
                  return true;
                } else if (client.location.name.toLowerCase().includes(filterValue)) {
                  res.push(chargeOrder);
                  return true;
                } else {
                  client.products.some(product => {
                    if (product.product.name.toLowerCase().includes(filterValue)) {
                      res.push(chargeOrder);
                      return true;
                    } else if (product.quantity.toString().includes(filterValue)) {
                      res.push(chargeOrder);
                      return true;
                    } else if (product.price.toString().includes(filterValue)) {
                      res.push(chargeOrder);
                      return true;
                    }
                  });
                }
              });
            }
            chargeOrder.products.some(product => {
              if (product.product.name.toLowerCase().includes(filterValue)) {
                res.push(chargeOrder);
                return true;
              } else if (product.quantity.toString().includes(filterValue)) {
                res.push(chargeOrder);
                return true;
              } else if (product.price.toString().includes(filterValue)) {
                res.push(chargeOrder);
                return true;
              }
            });
          }
        });
        filterArray[index] = res;
        res = null;
      });

      let filterResult: ChargeOrder[] = this.chargeOrders.slice();
      filterArray.forEach((r, index) => {
        filterResult = filterResult.filter(value => -1 !== r.indexOf(value));
      });

      this.dataSource.data = filterResult;
      if (this.dataSource.data.length > 0) {
        this.dataTable.first = 0;
      }
      this.changeDetectorRefs.detectChanges();
      filterArray = null;
      filterResult = null;

    });
  }

  ngOnInit() {
    this.filteredChargeOrders_last = this.filterSessionService.getChargeOrderFilter();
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
      this.chargeOrderService.getHistoryForUser({userId: this.user.id, start: dateStart, end: dateEnd}).subscribe(res => {
        this.chargeOrders = res;
        this.dataSource.data = this.chargeOrders;
        if (this.filteredChargeOrders_last) {
          this.applyFilter(this.filteredChargeOrders_last, 'Enter');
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
    this.changeDetectorRefs.detectChanges();
    forkJoin(
      this.statusService.get('chargeOrder'),
      this.chargeOrderService.getHistoryForUser({userId: this.user.id, start: dateStart, end: dateEnd})
    ).subscribe(data => {
      this.statuses = data[0];
      this.chargeOrders = data[1];
      this.dataSource.data = this.chargeOrders.slice();
      if (this.filteredChargeOrders_last) {
        this.applyFilter(this.filteredChargeOrders_last, 'Enter');
      }
      this.loading = false;
      this.changeDetectorRefs.detectChanges();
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
    this.router.navigate(['/chargeOrders/' + id + '/view']);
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
      this.chargeOrderService.dehistorize(id).subscribe(res => {
        const list: ChargeOrder[] = this.dataSource.data;
        list.splice(list.findIndex(ob => ob.id === id), 1);
        this.chargeOrders.splice(this.chargeOrders.findIndex(ob => ob.id === id), 1);
        this.dataSource.data = list;
        this.selection.clear();
        this.changeDetectorRefs.detectChanges();
        observer.next(true);
      }, error => {
        observer.next(false);
      });
    });
  }

  openDehistorizeConfirmDialog(ids: string[], fids: string[]) {
    const entity: string = CommonUtils.getTranslation(this.translate, 'CHARGE_ORDER');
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
                  this.toastr.success('Charge order ' + fids[0] + ' has successfuly been dehistorized.');
                }
                if (ids.length > 1 && total === ids.length) {
                  this.toastr.warning(oks + ' charge order(s) dehistorized successfully, ' + kos + ' failed.');
                }
              }
            );
          });
        }
      }
    );
  }

  printProduct(p: ChargeOrderProduct): string {
    return p.product.name + ' (' + p.quantity + 'L - ' + p.price + '€' + ')';
  }

  printClient(c: OrderClient): string {
    return '• ' + c.client.name + ' - ' + c.location.name;
  }

  formatProductOfOrder(product: OrderProduct): string {
    return product.product.name + ' (' + product.quantity + ' L)';
  }

  showProduct(chargeOrder: ChargeOrder) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.data = {
      products: chargeOrder.products,
    };

    const reference = this.dialog.open(ViewOrderProductComponent, dialogConfig);
    reference.afterClosed().subscribe(
      result => {
        if (result.update) {
          const productBackup: ChargeOrderProduct[] = JSON.parse(JSON.stringify(chargeOrder.products)); // deep-copy
          chargeOrder.products.forEach((product, index) => {
            product.price = result.prices[index];
          });
          this.chargeOrderService.updateFieldWithBodyParams(chargeOrder.id, 'prices', chargeOrder).subscribe(
            co => {
              this.toastr.success('Charge Order ' + co.fid + ' has successfuly been updated.');
              this.changeDetectorRefs.detectChanges();
            },
            error => {
              chargeOrder.products = productBackup;
              this.toastr.error('Charge Order has not been updated');
              this.changeDetectorRefs.detectChanges();
            }
          );
        }
      }
    );

  }

  private exportCSV() {
    const options = {
      showLabels: false,
      useBom: true,
      nullToEmptyString: true,
      fieldSeparator: ';',
      headers: [
        'ID',
        CommonUtils.getTranslation(this.translate, 'CODE'),
        CommonUtils.getTranslation(this.translate, 'PRODUCT_CO'),
        CommonUtils.getTranslation(this.translate, 'LITERS_CO'),
        CommonUtils.getTranslation(this.translate, 'QUANTITY_LOAD'),
        CommonUtils.getTranslation(this.translate, 'CONFIRMED_CO'),
        CommonUtils.getTranslation(this.translate, 'PRICE'),
        CommonUtils.getTranslation(this.translate, 'ORDER'),
        CommonUtils.getTranslation(this.translate, 'CLIENT'),
        CommonUtils.getTranslation(this.translate, 'LOCATION'),
        CommonUtils.getTranslation(this.translate, 'PRODUCT_O'),
        CommonUtils.getTranslation(this.translate, 'LITERS_O'),
        CommonUtils.getTranslation(this.translate, 'QUANTITY_SHIPPED'),
        CommonUtils.getTranslation(this.translate, 'QUANTITY_UNLOAD'),
        CommonUtils.getTranslation(this.translate, 'CONFIRMED_O'),
        CommonUtils.getTranslation(this.translate, 'PROVIDER'),
        CommonUtils.getTranslation(this.translate, 'TERMINAL'),
        CommonUtils.getTranslation(this.translate, 'CAE'),
        CommonUtils.getTranslation(this.translate, 'CREATED'),
        CommonUtils.getTranslation(this.translate, 'EXPIRATION'),
        CommonUtils.getTranslation(this.translate, 'NOTES'),
        CommonUtils.getTranslation(this.translate, 'MODALITY'),
        CommonUtils.getTranslation(this.translate, 'STATUS'),
      ]
    };

    const data = [];
    this.dataSource.data.forEach(item => {
      item.products.forEach(chargeOrderProduct => {
        if (item.order.id !== Constants.DEFAULT_UUID_VALUE) {
          const associatedProducts: { orderClient: OrderClient, orderProduct: OrderProduct }[] = this.foundClientProductRelatedToChargeOrderProduct(item.order, chargeOrderProduct);
          if (associatedProducts.length > 0) {
            associatedProducts.forEach((ap, index) => {
              data.push(
                {
                  id: item.fid,
                  code: item.code,
                  product_co: chargeOrderProduct.product.name,
                  liters_co: index === 0 ? chargeOrderProduct.quantity : 0,
                  load: index === 0 ? (chargeOrderProduct.loadedQuantity !== -1 ? chargeOrderProduct.loadedQuantity : Constants.DEFAULT_NO_VALUE_STRING) : 0,
                  confirmed_co: index === 0 ? (chargeOrderProduct.confirmedQuantity !== -1 ? chargeOrderProduct.confirmedQuantity : Constants.DEFAULT_NO_VALUE_STRING) : 0,
                  price: index === 0 ? chargeOrderProduct.price : 0,
                  order: item.order.fid,
                  client: ap.orderClient.client.name,
                  location: ap.orderClient.location.name,
                  product_o: ap.orderProduct.product.name,
                  liters_o: ap.orderProduct.quantity,
                  shipped: ap.orderProduct.shippedQuantity !== -1 ? ap.orderProduct.shippedQuantity : Constants.DEFAULT_NO_VALUE_STRING,
                  unload: ap.orderProduct.unloadedQuantity !== -1 ? ap.orderProduct.unloadedQuantity : Constants.DEFAULT_NO_VALUE_STRING,
                  confirmed_o: ap.orderProduct.confirmedQuantity !== -1 ? ap.orderProduct.confirmedQuantity : Constants.DEFAULT_NO_VALUE_STRING,
                  provider: item.provider.name,
                  terminal: item.terminal.name,
                  cae: item.cae.name,
                  created: this.formatTimestampToDateTimeAndSplitPageBreask(item.created),
                  expiration: this.formatTimestampToDateTimeAndSplitPageBreask(item.expiration),
                  notes: item.notes,
                  modality: item.modality,
                  status: this.mapStatus(item.status, this.statuses)
                }
              );
            });
          } else {
            data.push(
              {
                id: item.fid,
                code: item.code,
                product_co: chargeOrderProduct.product.name,
                liters_co: chargeOrderProduct.quantity,
                load: chargeOrderProduct.loadedQuantity !== -1 ? chargeOrderProduct.loadedQuantity : Constants.DEFAULT_NO_VALUE_STRING,
                confirmed_co: chargeOrderProduct.confirmedQuantity !== -1 ? chargeOrderProduct.confirmedQuantity : Constants.DEFAULT_NO_VALUE_STRING,
                price: chargeOrderProduct.price,
                order: item.order.fid,
                client: Constants.DEFAULT_NO_VALUE_STRING,
                location: Constants.DEFAULT_NO_VALUE_STRING,
                product_o: Constants.DEFAULT_NO_VALUE_STRING,
                liters_o: Constants.DEFAULT_NO_VALUE_STRING,
                shipped: Constants.DEFAULT_NO_VALUE_STRING,
                unload: Constants.DEFAULT_NO_VALUE_STRING,
                confirmed_o: Constants.DEFAULT_NO_VALUE_STRING,
                provider: item.provider.name,
                terminal: item.terminal.name,
                cae: item.cae.name,
                created: this.formatTimestampToDateTimeAndSplitPageBreask(item.created),
                expiration: this.formatTimestampToDateTimeAndSplitPageBreask(item.expiration),
                notes: item.notes,
                modality: item.modality,
                status: this.mapStatus(item.status, this.statuses)
              }
            );
          }
        } else {
          data.push(
            {
              id: item.fid,
              code: item.code,
              product_co: chargeOrderProduct.product.name,
              liters_co: chargeOrderProduct.quantity,
              load: chargeOrderProduct.loadedQuantity !== -1 ? chargeOrderProduct.loadedQuantity : Constants.DEFAULT_NO_VALUE_STRING,
              confirmed_co: chargeOrderProduct.confirmedQuantity !== -1 ? chargeOrderProduct.confirmedQuantity : Constants.DEFAULT_NO_VALUE_STRING,
              price: chargeOrderProduct.price,
              order: Constants.DEFAULT_NO_VALUE_STRING,
              client: Constants.DEFAULT_NO_VALUE_STRING,
              location: Constants.DEFAULT_NO_VALUE_STRING,
              product_o: Constants.DEFAULT_NO_VALUE_STRING,
              liters_o: Constants.DEFAULT_NO_VALUE_STRING,
              shipped: Constants.DEFAULT_NO_VALUE_STRING,
              unload: Constants.DEFAULT_NO_VALUE_STRING,
              confirmed_o: Constants.DEFAULT_NO_VALUE_STRING,
              provider: item.provider.name,
              terminal: item.terminal.name,
              cae: item.cae.name,
              created: this.formatTimestampToDateTimeAndSplitPageBreask(item.created),
              expiration: this.formatTimestampToDateTimeAndSplitPageBreask(item.expiration),
              notes: item.notes,
              modality: item.modality,
              status: this.mapStatus(item.status, this.statuses)
            }
          );
        }
      });
    });

    downloadCsv(data, CommonUtils.getTranslation(this.translate, 'CHARGE_ORDERS_HISTORY') + '-' + CommonUtils.formatDateTime_forExport(new Date()), options);
  }

  private foundClientProductRelatedToChargeOrderProduct(order: Order, chargeOrderProduct: ChargeOrderProduct): { orderClient: OrderClient, orderProduct: OrderProduct }[] {
    const clientProduct: { orderClient: OrderClient, orderProduct: OrderProduct }[] = [];

    order.clients.forEach(orderClient => {
      orderClient.products.forEach(orderProduct => {
        if (orderProduct.product.id === chargeOrderProduct.product.id) {
          clientProduct.push({orderClient, orderProduct});
        }
      });
    });

    return clientProduct;
  }

}
