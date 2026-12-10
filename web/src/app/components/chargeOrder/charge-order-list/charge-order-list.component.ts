import {statusTranslationKey} from '../../../common/entity-status';
import {DemoAccessService} from '../../../services/demo-access.service';
import {ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {SelectionModel} from '@angular/cdk/collections';
import {ToastrService} from 'ngx-toastr';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatTableDataSource} from '@angular/material/table';
import {ChargeOrder} from '../../../model/chargeOrder.model';
import {ChargeOrderService} from '../../../services/charge-order.service';
import {CommonUtils} from '../../../common/common.utils';
import {StatusService} from '../../../services/status.service';
import {Status} from '../../../model/status.model';
import {forkJoin} from 'rxjs';
import {Observable} from 'rxjs';
import {ConfirmActionComponent} from '../../../dialog/confirm-action/confirm-action.component';
import {User} from '../../../model/user.model';
import {Constants} from '../../../common/constants';
import {AuthorizationService} from '../../../services/authorization.service';
import {ViewOrderProductComponent} from '../../../dialog/view-order-product/view-order-product.component';
import {NotificationComponent} from '../../../dialog/notification/notification.component';
import {TranslateService} from '@ngx-translate/core';
import {FilterSessionService} from '../../../services/filter-session.service';
import {OrderClient} from '../../../model/orderClient.model';
import {ChargeOrderProduct} from '../../../model/chargeOrderProduct.model';
import {differenceInDays, isAfter, isBefore, isSameDay, isSameMonth, isSameYear, subDays} from 'date-fns-legacy';
import {OrderProduct} from '../../../model/orderProduct.model';
import {Table} from 'primeng/table';
import {downloadCsv} from '../../../common/csv-export';
import {Order} from '../../../model/order.model';
import {BulkEditorComponent} from '../../../dialog/bulk-editor/bulk-editor.component';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {LazyLoadEvent} from 'primeng/api';
import $ from 'jquery';

@Component({
  standalone: false,
  selector: 'app-charge-order-list',
  templateUrl: './charge-order-list.component.html',
  styleUrls: ['./charge-order-list.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChargeOrderListComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  _chargeOrder = ChargeOrder;
  public user: User;

  public form: UntypedFormGroup;
  public errors = {
    date: {error: false, errorTag: ''}
  };
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  formatTimestampToDateTimeAndSplitPageBreask = CommonUtils.formatTimestampToDateTimeAndSplitPageBreak;
  formatDateTime = CommonUtils.formatDateTime;
  mapStatus = (id: number, statuses: Status[]) => this.translate.instant(statusTranslationKey('chargeOrder', id) || CommonUtils.mapStatus(id, statuses));
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;

  dataSource: MatTableDataSource<ChargeOrder> = new MatTableDataSource<ChargeOrder>();
  selection = new SelectionModel<ChargeOrder>(true, []);
  chargeOrders: ChargeOrder[] = [];
  filteredChargeOrders: ChargeOrder[] = [];
  filteredChargeOrders_last: string = null;

  statuses: Status[];

  loading = true;
  totalRecords: number;

  @ViewChild('code', { static: false }) codeRef: ElementRef;
  @ViewChild('dataTable', { static: false }) dataTable: Table;
  minDate: Date;
  @ViewChild('owlDate', { static: true }) owlDate;
  dateStart: Date;
  dateEnd: Date;

  constructor(
    public demoAccess: DemoAccessService,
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

        for (let i = 0; i < this.chargeOrders.length; i++) {
          const chargeOrder = this.chargeOrders[i];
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

          } else if (filterValue.startsWith('optima>') || filterValue.startsWith('optima<') || filterValue.startsWith('optima!=') || filterValue.startsWith('optima=')) {
            const operator: string = filterValue.charAt(6);
            let i = 7;
            if (filterValue.charAt(7).includes('=')) {
              i++;
            }
            const operands: string[] = filterValue.substring(i, filterValue.length).split('/');
            const today = CommonUtils.getStartOfDate(operands[0], operands[1], operands[2]);

            if (operator.includes('>') && isAfter(new Date(chargeOrder.optimalUseDate), today)) {
              res.push(chargeOrder);
            } else if (operator.includes('<') && isBefore(new Date(chargeOrder.optimalUseDate), today) && chargeOrder.optimalUseDate) {
              res.push(chargeOrder);
            } else if (operator.includes('!') && chargeOrder.optimalUseDate &&
              !(isSameDay(new Date(chargeOrder.optimalUseDate), today)
                && isSameMonth(new Date(chargeOrder.optimalUseDate), today)
                && isSameYear(new Date(chargeOrder.optimalUseDate), today))) {
              res.push(chargeOrder);
            } else if (operator.includes('=') &&
              (isSameDay(new Date(chargeOrder.optimalUseDate), today)
                && isSameMonth(new Date(chargeOrder.optimalUseDate), today)
                && isSameYear(new Date(chargeOrder.optimalUseDate), today))) {
              res.push(chargeOrder);
            }

          } else if (filterValue.toLowerCase().startsWith('provider') || filterValue.toLowerCase().startsWith('proveedor')) {
            const value = filterValue.substring(filterValue.indexOf('=') + 1).trim();
            if (value && chargeOrder.provider && chargeOrder.provider.name.toLowerCase().includes(value)) {
              res.push(chargeOrder);
            }
          } else if (filterValue.toLowerCase().startsWith('terminal')) {
            const value = filterValue.substring(filterValue.indexOf('=') + 1).trim();
            if (value && chargeOrder.terminal && chargeOrder.terminal.name.toLowerCase().includes(value)) {
              res.push(chargeOrder);
            }
          } else if (filterValue.toLowerCase().startsWith('cae')) {
            const value = filterValue.substring(filterValue.indexOf('=') + 1).trim();
            if (value && chargeOrder.cae && chargeOrder.cae.name.toLowerCase().includes(value)) {
              res.push(chargeOrder);
            }
          } else if (filterValue.toLowerCase().startsWith('notas') || filterValue.toLowerCase().startsWith('notes')) {
            const value = filterValue.substring(filterValue.indexOf('=') + 1).trim();
            if (value && chargeOrder.notes && chargeOrder.notes.toLowerCase().includes(value)) {
              res.push(chargeOrder);
            }
          } else if (filterValue.toLowerCase().startsWith('modalidad') || filterValue.toLowerCase().startsWith('modality')) {
            const value = filterValue.substring(filterValue.indexOf('=') + 1).trim();
            if (value && chargeOrder.modality && chargeOrder.modality.toLowerCase().includes(value)) {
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
          } else if (this.mapStatus(chargeOrder.status, this.statuses).toLowerCase().includes(filterValue)) {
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
        }
        filterArray[index] = res;
        res = null;
      });

      let filterResult: ChargeOrder[] = this.chargeOrders.slice();
      filterArray.forEach((r, index) => {
        filterResult = filterResult.filter(value => -1 !== r.indexOf(value));
      });

      this.filteredChargeOrders = filterResult;
      this.totalRecords = this.filteredChargeOrders.length;
      this.dataSource.data = this.filteredChargeOrders.slice(0, 10);
      setTimeout(t => {
        if (this.dataSource.data.length > 0) {
          this.dataTable.first = 0;
        }
      }, 1000);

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
    this.changeDetectorRefs.detectChanges();
    forkJoin(
      this.statusService.get('chargeOrder'),
      this.chargeOrderService.getForUser({userId: this.user.id, start: dateStart, end: dateEnd})
    ).subscribe(data => {
      this.statuses = data[0];
      this.chargeOrders = data[1];
      this.filteredChargeOrders = this.chargeOrders.slice();
      this.totalRecords = this.chargeOrders.length;
      this.chargeOrders = this.chargeOrders.sort((a, b) => {
        return b.created - a.created;
      });
      this.dataSource.data = this.chargeOrders.slice(0, 10);
      if (this.filteredChargeOrders_last) {
        this.applyFilter(this.filteredChargeOrders_last, 'Enter');
      }
      this.loading = false;
      this.changeDetectorRefs.detectChanges();
    });
  }

  loadLazy(event: LazyLoadEvent) {
    if (!CommonUtils.isEmpty(this.chargeOrders) || !CommonUtils.isEmpty(this.filteredChargeOrders)) {
      this.dataSource.data = this.filteredChargeOrders.length > 0 ?
        this.filteredChargeOrders.slice(event.first, (event.first + event.rows)) :
        this.chargeOrders.slice(event.first, (event.first + event.rows));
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
    const ids: string[] = [];
    const fids: string[] = [];

    if (event.value.includes('remove')) {
      this.dataSource.data.forEach((row, index) => {
        if (this.selection.isSelected(row)) {
          ids.push(row.id);
          fids.push(row.fid);
        }
      });
      this.openRemoveConfirmDialog(ids, fids);
    }
    if (event.value.includes('export')) {
      this.exportCSV();
    }
    if (event.value.includes('refresh')) {
      this.getData(this.dateStart, this.dateEnd);
    }
    if (event.value.includes('edit')) {
      this.dataSource.data.forEach((row, index) => {
        if (this.selection.isSelected(row)) {
          ids.push(row.id);
          fids.push(row.fid);
        }
      });
      this.openBulkEditor(ids, fids);
    }
    if (event.value.includes('bulk')) {
      this.router.navigate(['/chargeOrders/bulk']);
    }
  }

  view(id: string) {
    this.router.navigate(['/chargeOrders/' + id + '/view']);
  }

  edit(id: string) {
    this.router.navigate(['/chargeOrders/' + id + '/edit']);
  }

  beforeRemove(id: string, fid: string) {
    const ids: string[] = [];
    const fids: string[] = [];
    ids.push(id);
    fids.push(fid);
    this.openRemoveConfirmDialog(ids, fids);
  }

  remove(id: string): Observable<any> {
    return new Observable((observer) => {
      this.chargeOrderService.delete(id).subscribe(clients => {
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

  openRemoveConfirmDialog(ids: string[], fids: string[]) {
    const entity: string = CommonUtils.getTranslation(this.translate, 'CHARGE_ORDER');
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
                  this.toastr.success('Charge order ' + fids[0] + ' has successfuly been deleted.');
                }
                if (ids.length > 1 && total === ids.length) {
                  this.toastr.warning(oks + ' charge order(s) deleted successfully, ' + kos + ' failed.');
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
          const chargeOrderToUpdate = JSON.parse(JSON.stringify(chargeOrder)); // deep-copy
          chargeOrderToUpdate.products.forEach((product, index) => {
            product.price = result.prices[index];
          });
          chargeOrderToUpdate.order = undefined;
          this.chargeOrderService.updateFieldWithBodyParams(chargeOrderToUpdate.id, 'prices', chargeOrderToUpdate).subscribe(
            co => {
              const i = this.chargeOrders.findIndex(c => c.id === co.id);
              this.chargeOrders[i] = co;
              this.dataSource.data = this.chargeOrders.slice(0, 10);
              this.toastr.success('Charge Order ' + co.fid + ' has successfuly been updated.');
              this.changeDetectorRefs.detectChanges();
            },
            error => {
              if (!error?.notified) this.toastr.error('Charge Order has not been updated');
              this.changeDetectorRefs.detectChanges();
            }
          );
        }
      }
    );

  }

  elementCodeChanges(event: any, element: ChargeOrder) {
    if (event.keyCode === 27) {
      element.editCode = false;
    } else if (event.keyCode === 13) {
      const current: ChargeOrder = this.chargeOrders.find(co => co.id === element.id);
      if (current.code === event.target.value) {
        this.resetEditMode();
        return;
      }
      this.updateChargeOrderCode(element, event.target.value.trim());
    }
  }

  elementNotesChanges(event: any, element: ChargeOrder) {
    if (event.keyCode === 27) {
      element.editNotes = false;
    } else if (event.keyCode === 13) {
      const current: ChargeOrder = this.chargeOrders.find(co => co.id === element.id);
      if (current.notes === event.target.value) {
        this.resetEditMode();
        return;
      }
      this.updateChargeOrderNotes(element, event.target.value);
    }
  }

  elementModalityChanges(event: any, element: ChargeOrder) {
    if (event.keyCode === 27) {
      element.editModality = false;
    } else if (event.keyCode === 13) {
      const current: ChargeOrder = this.chargeOrders.find(co => co.id === element.id);
      if (current.modality === event.target.value) {
        this.resetEditMode();
        return;
      }
      this.updateChargeOrderModality(element, event.target.value);
    }
  }

  dateValue(value: number): Date | null { return value ? new Date(value) : null; }

  saveDate(chargeOrder: ChargeOrder, field: 'expiration' | 'optimal', value: Date | null) {
    if (!value && field === 'optimal') { this.updateChargeOrderOptimal(chargeOrder, 99999); return; }
    if (!(value instanceof Date) || !Number.isFinite(value.getTime())) {
      this.toastr.error(this.translate.instant('INVALID_DATE'));
      return;
    }
    const timestamp = CommonUtils.dateToTimestampWithNoSecondsNandMillis(new Date(value));
    if (field === 'expiration') this.updateChargeOrderExpiration(chargeOrder, timestamp);
    else this.updateChargeOrderOptimal(chargeOrder, timestamp);
  }

  elementPriorityChanges(event: any, element: ChargeOrder) {
    if (event.keyCode === 27) {
      element.editPriority = false;
    } else if (event.keyCode === 13) {
      const current: ChargeOrder = this.chargeOrders.find(co => co.id === element.id);
      if (current.priority === event.target.value) {
        this.resetEditMode();
        return;
      }
      this.updateChargeOrderPriority(element, event.target.value);
    }
  }


  public updateChargeOrderCode(chargeOrder: ChargeOrder, code: string) {
    const codeBackup = chargeOrder.code;
    chargeOrder.code = code;
    this.chargeOrderService.update(chargeOrder).subscribe(
      chOrdr => {
        this.toastr.success('Charge Order ' + chOrdr.fid + ' has successfuly been updated.');
        this.goLiveEditModeForCode(undefined);
        const x = this.dataSource.data.findIndex(co => co.id === chOrdr.id);
        // this.dataSource.data[x] = chargeOrder;
        // this.chargeOrders[x] = chargeOrder;
        this.dataSource.data.forEach(co => {
          if (co.code === chOrdr.code) {
            co.duplicated = chOrdr.duplicated;
          }
        });
        this.chargeOrders.forEach(co => {
          if (co.code === chOrdr.code) {
            co.duplicated = chOrdr.duplicated;
          }
        });
        this.dataSource.data.forEach(co => {
          if (co.code === codeBackup && this.codeDontRepeat(codeBackup)) {
            co.duplicated = false;
          }
        });
        this.chargeOrders.forEach(co => {
          if (co.code === codeBackup && this.codeDontRepeat(codeBackup)) {
            co.duplicated = false;
          }
        });
        this.changeDetectorRefs.detectChanges();
      },
      error => {
        if (!error?.notified) this.toastr.error('Charge Order has not been updated');
        chargeOrder.code = codeBackup;
        this.goLiveEditModeForCode(undefined);
        this.changeDetectorRefs.detectChanges();
      }
    );
  }

  private codeDontRepeat(code: string): boolean {
    let x = 0;
    this.chargeOrders.forEach(co => {
      if (co.code === code) {
        x++;
      }
      if (x > 1) {
        return;
      }
    });
    return x <= 1;
  }

  public updateChargeOrderNotes(chargeOrder: ChargeOrder, notes: string) {
    const notesBackup = chargeOrder.notes;
    chargeOrder.notes = notes;
    this.chargeOrderService.updateFieldWithQueryParams(chargeOrder.id, 'notes', notes).subscribe(
      chOrdr => {
        this.toastr.success('Charge Order ' + chOrdr.fid + ' has successfuly been updated.');
        this.goLiveEditModeForNotes(undefined);
        this.replaceChargeOrder(chOrdr);
        this.changeDetectorRefs.detectChanges();
      },
      error => {
        if (!error?.notified) this.toastr.error('Charge Order has not been updated');
        chargeOrder.notes = notesBackup;
        this.goLiveEditModeForNotes(undefined);
        this.changeDetectorRefs.detectChanges();
      }
    );
  }

  public updateChargeOrderModality(chargeOrder: ChargeOrder, modality: string) {
    const modalityBackup = chargeOrder.modality;
    chargeOrder.modality = modality;
    this.chargeOrderService.updateFieldWithQueryParams(chargeOrder.id, 'modality', modality).subscribe(
      chOrdr => {
        this.toastr.success('Charge Order ' + chOrdr.fid + ' has successfuly been updated.');
        this.goLiveEditModeForModality(undefined);
        this.replaceChargeOrder(chOrdr);
        this.changeDetectorRefs.detectChanges();
      },
      error => {
        if (!error?.notified) this.toastr.error('Charge Order has not been updated');
        chargeOrder.modality = modalityBackup;
        this.goLiveEditModeForModality(undefined);
        this.changeDetectorRefs.detectChanges();
      }
    );
  }

  private replaceChargeOrder(updated: ChargeOrder) {
    const replace = (items: ChargeOrder[]) => items.map(item => item.id === updated.id ? updated : item);
    this.chargeOrders = replace(this.chargeOrders);
    this.filteredChargeOrders = replace(this.filteredChargeOrders);
    this.dataSource.data = replace(this.dataSource.data);
    this.changeDetectorRefs.detectChanges();
  }

  public updateChargeOrderExpiration(chargeOrder: ChargeOrder, expiration: number) {
    const expirationBackup = chargeOrder.expiration;
    chargeOrder.expiration = expiration;
    this.chargeOrderService.updateFieldWithQueryParams(chargeOrder.id, 'expiration', expiration).subscribe(
      chOrdr => {
        this.toastr.success('Charge Order ' + chOrdr.fid + ' has successfuly been updated.');
        this.goLiveEditModeForExpiration(undefined);
        this.replaceChargeOrder(chOrdr);
        this.changeDetectorRefs.detectChanges();
      },
      error => {
        if (!error?.notified) this.toastr.error('Charge Order has not been updated');
        chargeOrder.expiration = expirationBackup;
        this.goLiveEditModeForExpiration(undefined);
        this.changeDetectorRefs.detectChanges();
      }
    );
  }

  public updateChargeOrderOptimal(chargeOrder: ChargeOrder, optimal: number) {
    const optimalBackup = chargeOrder.optimalUseDate;
    chargeOrder.optimalUseDate = optimal;
    this.chargeOrderService.updateFieldWithQueryParams(chargeOrder.id, 'optimal', optimal).subscribe(
      chOrdr => {
        this.toastr.success('Charge Order ' + chOrdr.fid + ' has successfuly been updated.');
        this.goLiveEditModeForOptimal(undefined);
        this.replaceChargeOrder(chOrdr);
        this.changeDetectorRefs.detectChanges();
      },
      error => {
        if (!error?.notified && error.code) {
          this.toastr.error(CommonUtils.getTranslation(this.translate, 'ERROR_' + error.code));
        } else {
          if (!error?.notified) this.toastr.error('Charge Order has not been updated');
        }
        chargeOrder.optimalUseDate = optimalBackup;
        this.goLiveEditModeForOptimal(undefined);
        this.changeDetectorRefs.detectChanges();
      }
    );
  }

  public updateChargeOrderPriority(chargeOrder: ChargeOrder, priority: number) {
    if (!priority) {
      priority = 99999;
    }
    const priorityBackup = chargeOrder.priority;
    chargeOrder.priority = priority;
    this.chargeOrderService.updateFieldWithQueryParams(chargeOrder.id, 'priority', priority).subscribe(
      chOrdr => {
        this.toastr.success('Charge Order ' + chOrdr.fid + ' has successfuly been updated.');
        this.goLiveEditModeForPriority(undefined);
        this.replaceChargeOrder(chOrdr);
        this.changeDetectorRefs.detectChanges();
      },
      error => {
        if (!error?.notified) this.toastr.error('Charge Order has not been updated');
        chargeOrder.priority = priorityBackup;
        this.goLiveEditModeForPriority(undefined);
        this.changeDetectorRefs.detectChanges();
      }
    );
  }

  resetEditMode() {
    this.dataSource.data.forEach(e => {
      e.editCode = false;
      e.editNotes = false;
      e.editModality = false;
      e.editExpiration = false;
      e.editOptimal = false;
      e.editPriority = false;
    });
  }

  goLiveEditModeForCode(element) {
    this.resetEditMode();
    if (!element) {
      return;
    }
    if (element.status === ChargeOrder.STATUS_COMPLETE || element.status === ChargeOrder.STATUS_PLANIFIED || element.status === ChargeOrder.STATUS_EXPIRED) {
      this.toastr.warning(CommonUtils.getTranslation(this.translate, 'CANT_EDIT_CO_IN_STATE', {value1: this.mapStatus(element.status, this.statuses)}));
      return;
    }

    element.editCode = !element.editCode;
    setTimeout(() => {
      $('#code_' + element.fid).focus();
      $('#code_' + element.fid).focusout(() => {
        this.resetEditMode();
        $('#code_' + element.fid).unbind();
      });
    });
  }

  goLiveEditModeForNotes(element) {
    this.resetEditMode();
    if (!element) {
      return;
    }

    element.editNotes = !element.editNotes;
    setTimeout(() => {
      $('#notes_' + element.fid).focus();
      $('#notes_' + element.fid).focusout(() => {
        this.resetEditMode();
        $('#notes_' + element.fid).unbind();
      });
    });
  }

  goLiveEditModeForModality(element) {
    this.resetEditMode();
    if (!element) {
      return;
    }

    element.editModality = !element.editModality;
    setTimeout(() => {
      $('#modality_' + element.fid).focus();
      $('#modality_' + element.fid).focusout(() => {
        this.resetEditMode();
        $('#modality_' + element.fid).unbind();
      });
    });
  }

  goLiveEditModeForExpiration(element) {
    this.resetEditMode();
    if (!element) {
      return;
    }

    this.minDate = new Date();
    element.editExpiration = !element.editExpiration;
    setTimeout(() => {
      $('#expiration_' + element.fid).focus();
      $('#expiration_' + element.fid).click();
      $('#expiration_' + element.fid).focusout(() => {
        $('#expiration_' + element.fid).unbind();
      });
    });
  }

  goLiveEditModeForOptimal(element) {
    this.resetEditMode();
    if (!element) {
      return;
    }

    this.minDate = new Date();
    element.editOptimal = !element.editOptimal;
    setTimeout(() => {
      $('#optimal_' + element.fid).focus();
      $('#optimal_' + element.fid).click();
      $('#optimal_' + element.fid).focusout(() => {
        $('#optimal_' + element.fid).unbind();
      });
    });
  }

  goLiveEditModeForPriority(element) {
    this.resetEditMode();
    if (!element) {
      return;
    }

    this.minDate = new Date();
    element.editPriority = !element.editPriority;
    setTimeout(() => {
      $('#priority_' + element.fid).focus();
      $('#priority_' + element.fid).click();
      $('#priority_' + element.fid).focusout(() => {
        $('#priority_' + element.fid).unbind();
      });
    });
  }

  beforeReject(id: string) {
    const chargeOrder: ChargeOrder = this.chargeOrders.find(co => co.id === id);
    this.openRejectConfirmDialog(chargeOrder);
  }

  openRejectConfirmDialog(chargeOrder: ChargeOrder) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '35em';
    dialogConfig.data = {
      text: CommonUtils.getTranslation(this.translate, 'REJECT_COMFIRM_TEXT', {value1: chargeOrder.order.fid}),
    };

    const reference = this.dialog.open(NotificationComponent, dialogConfig);

    reference.afterClosed().subscribe(
      result => {
        if (result) {
          this.chargeOrderService.detachOrder(chargeOrder.id).subscribe(updated => {
            this.replaceChargeOrder(updated);
            this.toastr.success(this.translate.instant('ORDER_DETACHED'));
          }, () => {});
        }
      }
    );
  }

  beforeExpire(id: string) {
    const chargeOrder: ChargeOrder = this.chargeOrders.find(co => co.id === id);
    this.openExpireConfirmDialog(chargeOrder);
  }

  openExpireConfirmDialog(chargeOrder: ChargeOrder) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '35em';
    dialogConfig.data = {
      text: CommonUtils.getTranslation(this.translate, 'EXPIRES_COMFIRM_TEXT', {value1: chargeOrder.fid}),
    };

    const reference = this.dialog.open(NotificationComponent, dialogConfig);

    reference.afterClosed().subscribe(
      result => {
        if (result) {
          const orderStatus_bck = chargeOrder.status;
          chargeOrder.order.chargeOrders = [];
          // chargeOrder.order.clients = [];
          this.chargeOrderService.expires(chargeOrder).subscribe(
            res => {
              chargeOrder.status = res.status;
              this.toastr.success('Charge Order ' + chargeOrder.fid + ' has successfuly been updated.');
              this.changeDetectorRefs.detectChanges();
            },
            error => {
              chargeOrder.status = orderStatus_bck;
              if (!error?.notified) this.toastr.error('Charge Order has not been updated');
              this.changeDetectorRefs.detectChanges();
            }
          );
        }
      }
    );
  }

  beforeLock(id: any) {
    const chargeOrder: ChargeOrder = this.chargeOrders.find(co => co.id === id);
    this.openLockConfirmDialog(chargeOrder);
  }

  openLockConfirmDialog(chargeOrder: ChargeOrder) {
    const dialogConfig = new MatDialogConfig();
    let texto: string = CommonUtils.getTranslation(this.translate, 'UNLOCK_COMFIRM_TEXT', {value1: chargeOrder.fid});
    if (chargeOrder.status != ChargeOrder.STATUS_LOCKED) {
      texto = CommonUtils.getTranslation(this.translate, 'LOCK_COMFIRM_TEXT', {value1: chargeOrder.fid});
    }

    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '35em';
    dialogConfig.data = {
      text: texto
    };

    const reference = this.dialog.open(NotificationComponent, dialogConfig);

    reference.afterClosed().subscribe(
      result => {
        if (result) {
          const orderStatus_bck = chargeOrder.status;
          chargeOrder.order.chargeOrders = [];
          // chargeOrder.order.clients = [];
          this.chargeOrderService.lock(chargeOrder).subscribe(
            res => {
              chargeOrder.status = res.status;
              this.toastr.success('Charge Order ' + chargeOrder.fid + ' has successfuly been updated.');
              this.changeDetectorRefs.detectChanges();
            },
            error => {
              chargeOrder.status = orderStatus_bck;
              if (!error?.notified) this.toastr.error('Charge Order has not been updated');
              this.changeDetectorRefs.detectChanges();
            }
          );
        }
      }
    );
  }

  update(chargeOrder: ChargeOrder, attribute: string, value: any): Observable<any> {
    return new Observable((observer) => {
      const backup: ChargeOrder = JSON.parse(JSON.stringify(chargeOrder)); // deep-copy
      chargeOrder.updateByAttribute(attribute, value);
      const fields = {PRIORITY: 'priority', MODALITY: 'modality', NOTES: 'notes', OPTIMAL_DATE: 'optimal'};
      const request = fields[attribute]
        ? this.chargeOrderService.updateFieldWithQueryParams(chargeOrder.id, fields[attribute], value ?? 99999)
        : this.chargeOrderService.update(chargeOrder);
      request.subscribe(co => {
        this.replaceChargeOrder(co);

        observer.next(true);
      }, error => {
        this.replaceChargeOrder(backup);

        observer.next(false);
      });
    });
  }

  private openBulkEditor(ids: string[], fids: string[]) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.data = {
      attributes: ChargeOrder.BULK_EDITABLE_ATTRIBUTES
    };

    const reference = this.dialog.open(BulkEditorComponent, dialogConfig);
    reference.afterClosed().subscribe(
      result => {
        if (result) {
          let oks = 0;
          let kos = 0;
          let total = 0;
          ids.forEach((id) => {
            const element: ChargeOrder = this.chargeOrders.find(co => co.id === id);
            this.update(element, result.attribute, result.value).subscribe(
              res => {
                if (res) {
                  oks++;
                  total++;
                } else {
                  kos++;
                  total++;
                }
                if (ids.length === 1 && oks) {
                  this.toastr.success('Charge order ' + fids[0] + ' has successfuly been updated.');
                }
                if (ids.length > 1 && total === ids.length) {
                  this.toastr.warning(oks + ' charge order(s) updated successfully, ' + kos + ' failed.');
                }

                this.selection.clear();
                this.changeDetectorRefs.detectChanges();
              }
            );
          });
        }
      }
    );
  }

  expirationPickerClose(element) {
    if (!element) {
      return;
    }
    const value = $('#expiration_' + element.fid).val();
    if (!value) {
      this.resetEditMode();
    }
  }

  optimalPickerClose(element) {
    if (!element) {
      return;
    }
    const value = $('#optimal_' + element.fid).val();
    if (!value) {
      this.resetEditMode();
    }
  }

  private exportCSV() {
    const options = {
      showLabels: false,
      useBom: true,
      nullToEmptyString: true,
      fieldSeparator: ';',
      decimalseparator: ',',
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
    const set: ChargeOrder[] = this.selection.hasValue() ? this.selection.selected : this.chargeOrders;

    set.forEach(item => {
      (item.products || []).forEach(chargeOrderProduct => {
        if (item.order?.id && item.order.id !== Constants.DEFAULT_UUID_VALUE) {
          const associatedProducts: { orderClient: OrderClient, orderProduct: OrderProduct }[] = this.foundClientProductRelatedToChargeOrderProduct(item.order, chargeOrderProduct);
          if (associatedProducts.length > 0) {
            associatedProducts.forEach((ap, index) => {
              data.push(
                {
                  id: item.fid,
                  code: item.code,
                  product_co: chargeOrderProduct.product?.name,
                  liters_co: index === 0 ? chargeOrderProduct.quantity : 0,
                  load: index === 0 ? (chargeOrderProduct.loadedQuantity !== -1 ? chargeOrderProduct.loadedQuantity : Constants.DEFAULT_NO_VALUE_STRING) : 0,
                  confirmed_co: index === 0 ? (chargeOrderProduct.confirmedQuantity !== -1 ? chargeOrderProduct.confirmedQuantity : Constants.DEFAULT_NO_VALUE_STRING) : 0,
                  price: index === 0 ? chargeOrderProduct.price : 0,
                  order: item.order.fid,
                  client: ap.orderClient.client?.name,
                  location: ap.orderClient.location?.name,
                  product_o: ap.orderProduct.product?.name,
                  liters_o: ap.orderProduct.quantity,
                  shipped: ap.orderProduct.shippedQuantity !== -1 ? ap.orderProduct.shippedQuantity : Constants.DEFAULT_NO_VALUE_STRING,
                  unload: ap.orderProduct.unloadedQuantity !== -1 ? ap.orderProduct.unloadedQuantity : Constants.DEFAULT_NO_VALUE_STRING,
                  confirmed_o: ap.orderProduct.confirmedQuantity !== -1 ? ap.orderProduct.confirmedQuantity : Constants.DEFAULT_NO_VALUE_STRING,
                  provider: item.provider?.name,
                  terminal: item.terminal?.name,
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
                product_co: chargeOrderProduct.product?.name,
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
                provider: item.provider?.name,
                terminal: item.terminal?.name,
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
              product_co: chargeOrderProduct.product?.name,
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
              provider: item.provider?.name,
              terminal: item.terminal?.name,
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

    const exported = new Set(data.map(row => row.id));
    set.filter(item => !exported.has(item.fid)).forEach(item => {
      const fields: Record<number, unknown> = {0: item.fid, 1: item.code, 20: item.notes, 21: item.modality, 22: this.mapStatus(item.status, this.statuses)};
      data.push(Object.fromEntries(options.headers.map((_, index) => [index === 0 ? 'id' : 'column' + index, fields[index] ?? ''])));
    });

    downloadCsv(data, CommonUtils.getTranslation(this.translate, 'CHARGE_ORDERS') + '-' + CommonUtils.formatDateTime_forExport(new Date()), options);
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

  evaLockIcon(chargeOrder: ChargeOrder): string {
    let icon = 'fas fa-lock';
    if (!chargeOrder) {
      return icon;
    }
    if (chargeOrder.status === ChargeOrder.STATUS_LOCKED) {
      icon = 'fas fa-unlock';
    }
    return icon;
  }
}
