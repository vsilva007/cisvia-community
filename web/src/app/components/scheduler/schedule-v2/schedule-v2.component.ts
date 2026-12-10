import {CalendarEvent} from 'angular-calendar';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  ViewContainerRef,
  ViewEncapsulation
} from '@angular/core';
import {CommonUtils} from '../../../common/common.utils';
import {Constants} from '../../../common/constants';
import {User} from '../../../model/user.model';
import {addDays, endOfDay, format, isAfter, isBefore, isSameDay, isSameMonth, isSameYear, startOfDay, subDays} from 'date-fns-legacy';
import {forkJoin, Subject, Subscription} from 'rxjs';
import {Observable} from 'rxjs';
import {Status} from '../../../model/status.model';
import {Order} from '../../../model/order.model';
import {Planning} from '../../../model/planning.model';
import {DomSanitizer} from '@angular/platform-browser';
import {TranslateService} from '@ngx-translate/core';
import {AuthorizationService} from '../../../services/authorization.service';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatTableDataSource} from '@angular/material/table';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {OrderService} from '../../../services/order.service';
import {UserService} from '../../../services/user.service';
import {PlanningService} from '../../../services/planning.service';
import {StatusService} from '../../../services/status.service';
import {ChargeOrderService} from '../../../services/charge-order.service';
import {ConfirmActionComponent} from '../../../dialog/confirm-action/confirm-action.component';
import {ModifyPlanningComponent} from '../../../dialog/modify-planning/modify-planning.component';
import {LazyLoadEvent} from 'primeng/api';
import {SelectionModel} from '@angular/cdk/collections';
import {OrderProduct} from '../../../model/orderProduct.model';
import {OrderClient} from '../../../model/orderClient.model';
import {ViewOrderClientComponent} from '../../../dialog/view-order-client/view-order-client.component';
import {Client} from '../../../model/client.model';
import {Location} from '../../../model/location.model';
import {Product} from '../../../model/product.model';
import {ClientService} from '../../../services/client.service';
import {LocationService} from '../../../services/location.service';
import {ProductService} from '../../../services/product.service';
import {Table} from 'primeng/table';
import {ChargeOrder} from '../../../model/chargeOrder.model';
import {NotificationComponent} from '../../../dialog/notification/notification.component';
import {ConfirmPlanningComponent} from '../../../dialog/confirm-planning/confirm-planning.component';
import {map, startWith} from 'rxjs/operators';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';

import {PlanningDetailsAndActionsComponent} from '../../../dialog/planning-details-and-actions/planning-details-and-actions.component';
import {ConstantService} from '../../../services/constant.service';
import {DriverGroup} from '../../../model/driverGroup.model';


@Component({
  standalone: false,
  selector: 'app-schedule-v2',
  templateUrl: './schedule-v2.component.html',
  styleUrls: ['./schedule-v2.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class ScheduleV2Component implements OnInit, AfterViewInit, OnDestroy {
  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;
  _order = Order;

  dateFormat = format;
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  formatDateTime = CommonUtils.formatDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;

  refresh: Subject<any> = new Subject();
  events: any[] = [];
  onCalendarEventClick = (event: any) => this.eventClick(event);
  onCalendarDateClick = (event: any) => this.dateClick(event);
  resources: any[];
  resourceColumns: [
    {
      labelText: string,
      field: string,
      width: string
    }];
  locale = 'es';
  header;
  customButtons;
  private planningRequest?: Subscription;
  private languageSubscription?: Subscription;
  @ViewChild('calendarEl', { static: false }) calendarEl: ElementRef;
  @ViewChild('containerEl', { static: false }) containerEl: ElementRef;
  @ViewChild('dataTable', { static: false }) dataTable: Table;
  public form: UntypedFormGroup;

  dataSource: MatTableDataSource<Order> = new MatTableDataSource<Order>();
  selection = new SelectionModel<Order>(true, []);
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  orderStatuses: Status[];
  planningStatuses: Status[];
  clients: Client[];
  locations: Location[];
  products: Product[];
  driverGroups: DriverGroup[] = [];

  users: User[] = [];
  filteredUsers: User[] = [];
  plannings: Planning[] = [];
  full_plannings: Planning[] = [];
  filteredUsers_last: string = null;
  filteredOrders_last: string = null;
  userlist: Observable<User[]>;

  selectedOrder: string;
  selectedUser: string;
  selectedUsers: string[] = [];
  selectedDate: Date = undefined;
  selectedGroup: string | null = null;

  loading = true;
  calendarLoading = false;
  totalRecords: number;
  orderDivWidth: string;
  showCalendar = true;
  cols: any[];
  currentCalendarDay: Date;

  assignChannel = new BroadcastChannel('assign');
  refreshChannel = new BroadcastChannel('refresh');

  constructor(
    private _sanitizer: DomSanitizer,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef,
    private formBuilder: UntypedFormBuilder,
    private authorizationService: AuthorizationService,
    private dialog: MatDialog,
    private toastr: ToastrService, vcr: ViewContainerRef,
    private route: ActivatedRoute, private router: Router,
    private orderService: OrderService,
    private userService: UserService,
    private planningService: PlanningService,
    private statusService: StatusService,
    private chargeOrderService: ChargeOrderService,
    private clientService: ClientService,
    private locationService: LocationService,
    private productService: ProductService,
    private constantService: ConstantService
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());

    this.assignChannel.onmessage = (event: MessageEvent) => {
      console.log('ASSIGN');
      this.selectedOrder = event.data;
    };
    this.refreshChannel.onmessage = (event: MessageEvent) => {
      console.log('REFRESH');
      this.toastr.clear();
      const dateEnd = endOfDay(this.currentCalendarDay);
      const dateStart = startOfDay(this.currentCalendarDay);
      forkJoin([
          this.orderService.getSchedulableOrders({userId: this.user.id}),
          this.planningService.getForUser({userId: this.user.id, start: dateStart, end: dateEnd})
        ]
      ).subscribe(data => {
        this.setOrders(data[0]);
        if (this.filteredOrders_last) {
          this.applyOrdersFilter(this.filteredOrders_last, 'Enter');
        }

        this.plannings = data[1];
        this.evaluateCalendarEvents();

        this.cdr.detectChanges();
      });
    };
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

  applyUsersFilter(filterValue: string, key: string) {
    if (filterValue.length > 0 && key && !key.includes('Enter') && !key.includes('Escape')) {
      return;
    }
    if (key.includes('Escape')) {
      filterValue = '';
    }
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    this.filterUsersData(filterValue);
    this.filteredUsers_last = filterValue;
  }

  private filterUsersData(filter: string) {
    setTimeout(() => {
      const multiFilter: string[] = filter.split('+');
      let filterArray: any[] = new Array(multiFilter.length);

      multiFilter.forEach((filterValue, index) => {
        let res: User[] = [];
        filterValue = filterValue.trim();

        this.users.forEach(user => {
          if (user.name && user.name.toLowerCase().includes(filterValue)) {
            res.push(user);
          } else if (user.surname && user.surname.toLowerCase().includes(filterValue)) {
            res.push(user);
          } else if (user.login && user.login.toLowerCase().includes(filterValue)) {
            res.push(user);
          } else if (user.role && user.role.type.toLowerCase().includes(filterValue)) {
            res.push(user);
          }
        });
        filterArray[index] = res;
        res = null;
      });

      let filterResult: User[] = this.users.slice();
      filterArray.forEach((r, index) => {
        filterResult = filterResult.filter(value => -1 !== r.indexOf(value));
      });

      this.filteredUsers = filterResult;
      filterArray = null;
      filterResult = null;
    });

  }

  applyOrdersFilter(filterValue: string, key: string) {
    if (filterValue.length > 0 && key && !key.includes('Enter') && !key.includes('Escape')) {
      return;
    }
    if (key.includes('Escape')) {
      filterValue = '';
    }
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    this.filterOrdersData(filterValue);
    this.filteredOrders_last = filterValue;
  }

  private filterOrdersData(filter: string) {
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
          } else if (this.mapStatus(order.status, this.orderStatuses).includes(filterValue)) {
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
                  } else if (product.price.toString().includes(filterValue)) {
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

      this.filteredOrders = filterResult;
      this.totalRecords = this.filteredOrders.length;
      this.dataSource.data = this.filteredOrders.slice(0, 10);
      setTimeout(t => {
        if (this.dataSource.data.length > 0) {
          this.dataTable.first = 0;
          this.dataTable.reset();
        }
      }, 1000);

      filterArray = null;
      filterResult = null;
      this.cdr.detectChanges();
    });
  }

  ngOnInit() {
    this.orderDivWidth = window.innerWidth * 0.50 + 'px';
    this.showCalendar = true;

    this.user = this.authorizationService.getCurrentUser();

    this.form = this.formBuilder.group({
      user: ['', Validators.required]
    });

    this.cols = [
      {field: 'sel', header: 'SEL'},
      {field: 'clients', header: 'CLIENTS'},
      {field: 'fid', header: 'ORDER'},
      {field: 'date', header: 'DATE'},
      {field: 'dateFrom', header: 'DATE_FROM'},
      {field: 'dateTo', header: 'DATE_TO'},
      {field: 'base', header: 'BASE'},
      {field: 'terminal', header: 'TERMINAL'},
      {field: 'cae', header: 'CAE'},
      {field: 'status', header: 'STATUS'}
    ];

    this.startFilter();
    this.defineCalendarButtons();
    this.languageSubscription = this.translate.onLangChange.subscribe(() => {
      this.defineCalendarButtons();
      this.cdr.markForCheck();
    });
    this.getData();
  }

  private defineCalendarButtons() {
    this.locale = this.authorizationService.getLanguage() === 'es' ? 'es' : 'en';
    this.header = {
      left: 'customPrev,customNext customToday',
      center: 'title',
      right: 'myCustomButton'
    };

    const customText = CommonUtils.getTranslation(this.translate, 'VIEW_ORDERS');
    this.customButtons = {
      myCustomButton: {
        text: customText,
        click: function () {
          this.switchView();
        }.bind(this)
      },
      customPrev: {
        text: this.translate.instant('CALENDAR_PREVIOUS'),
        hint: this.translate.instant('CALENDAR_PREVIOUS'),
        click: function () {
          this.currentCalendarDay = subDays(this.currentCalendarDay, 1);
      
          this.getAndEvaluatePlannings();
        }.bind(this)
      },
      customNext: {
        text: this.translate.instant('CALENDAR_NEXT'),
        hint: this.translate.instant('CALENDAR_NEXT'),
        click: function () {
          this.currentCalendarDay = addDays(this.currentCalendarDay, 1);
      
          this.getAndEvaluatePlannings();
        }.bind(this)
      },
      customToday: {
        text: this.translate.instant('TODAY'),
        click: function () {
          this.currentCalendarDay = new Date();
      
          this.getAndEvaluatePlannings();
        }.bind(this)
      }
    };
    this.translate.get('TODAY').subscribe(res => this.customButtons.customToday.text = res);
  }

  ngAfterViewInit(): void {

  }

  private getData() {
    this.loading = true;
    this.currentCalendarDay = new Date();
    const dateEnd = endOfDay(this.currentCalendarDay);
    const dateStart = startOfDay(this.currentCalendarDay);
    forkJoin(
      this.orderService.getSchedulableOrders({userId: this.user.id}),
      this.statusService.get('order'),
      this.userService.getDrivers(),
      this.statusService.get('planning'),
      this.planningService.getForUser({userId: this.user.id, start: dateStart, end: dateEnd}),
      this.clientService.getForUser({userId: this.user.id}),
      this.locationService.getForUser({userId: this.user.id}),
      this.productService.get(),
      this.constantService.get<DriverGroup>('driverGroup')
    ).subscribe(data => {
      this.setOrders(data[0]);
      this.orderStatuses = data[1];

      if (this.filteredOrders_last) {
        this.applyOrdersFilter(this.filteredOrders_last, 'Enter');
      }

      this.users = data[2];
      this.filteredUsers = this.users.slice();
      if (this.filteredUsers_last) {
        this.applyUsersFilter(this.filteredUsers_last, 'Enter');
      }

      this.planningStatuses = data[3];
      this.plannings = data[4];
      this.full_plannings = this.plannings;
      this.evaluateCalendarEvents();
      this.updateCalendarUsers(undefined);
      this.clients = data[5];
      this.locations = data[6];
      this.products = data[7];
      this.driverGroups = data[8];
      this.selectedGroup = this.driverGroups?.[0]?.name ?? null;

      this.updateUsers();
      this.loading = false;
      this.cdr.detectChanges();
    });
  }

  private getPlanningData(date: Date) {
    this.planningRequest?.unsubscribe();
    this.calendarLoading = true;
    this.events = [];
    this.cdr.detectChanges();
    const dateEnd = endOfDay(date);
    const dateStart = startOfDay(date);
    this.planningRequest = this.planningService.getForUser({userId: this.user.id, start: dateStart, end: dateEnd}).subscribe(
      plannings => {
        this.plannings = plannings;
        this.evaluateCalendarEvents();
        this.updateCalendarUsers2();
        this.calendarLoading = false;
        this.cdr.detectChanges();


      }, error => {
        this.calendarLoading = false;
        this.toastr.error(this.translate.instant('CALENDAR_LOAD_ERROR'));
        this.cdr.detectChanges();

      });
  }

  private setOrders(orders: any) {
    this.orders = orders;
    this.totalRecords = this.orders.length;
    this.orders = this.orders.sort((a, b) => {
      return b.created - a.created;
    });
    this.dataSource.data = this.orders.slice(0, 10);
    setTimeout(t => {
      if (this.dataSource.data.length > 0 && this.dataTable) {
        this.dataTable.first = 0;
        this.dataTable.reset();
      }
    }, 1000);
  }

  loadLazy(event: LazyLoadEvent) {
    if (!CommonUtils.isEmpty(this.orders) || !CommonUtils.isEmpty(this.filteredOrders)) {
      this.dataSource.data = this.filteredOrders.length > 0 ?
        this.filteredOrders.slice(event.first, (event.first + event.rows)) :
        this.orders.slice(event.first, (event.first + event.rows));
    }
  }

  private getAndEvaluatePlannings() {
    this.getPlanningData(this.currentCalendarDay);
  }

  selectCalendarDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
    const date = new Date(value + 'T00:00:00');
    if (!Number.isFinite(date.getTime())) return;
    this.currentCalendarDay = date;

    this.getAndEvaluatePlannings();
  }

  handleEvent(action: string, event: CalendarEvent): void {
    if (action === 'Clicked') {
      const planning: Planning = this.plannings.find(p => p.id === event.id);
      this.viewPlanning(planning.id);
    }
    if (action === 'Deleted') {
      const planning: Planning = this.plannings.find(p => p.id === event.id);
      this.beforeRemove(planning.id, planning.fid);
    }
    if (action === 'Edited') {
      const planning: Planning = this.plannings.find(p => p.id === event.id);
      this.openEditDialog(planning.id);
    }
  }

  viewPlanning(id: string) {
    this.router.navigate(['/plannings/' + id + '/view']);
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
        if (!error?.notified) this.toastr.error(error.message === 'ORDER_ALREADY_PLANNED' ? this.translate.instant('ORDER_ALREADY_PLANNED') : this.translate.instant('CALENDAR_LOAD_ERROR'));
      }
    );
  }

  updateStatus(id: string, fid: string, status: number) {
    this.planningService.updateStatus(id, status).subscribe(() => {
      this.toastr.info('Planning ' + fid + ' change his status to ' + this.mapStatus(status, this.planningStatuses));
      this.getData();
    }, error => {
      if (!error?.notified) this.toastr.error('Fail to change planning ' + fid + ' status.');
    });
  }

  openRemoveConfirmDialog(ids: string[], fids: string[]) {
    const entity: string = CommonUtils.getTranslation(this.translate, 'WORK_ORDER');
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
          ids.forEach((id, index) => {
            this.remove(id, fids[index]);
          });
        }
      }
    );
  }

  remove(id: string, fid: string) {
    this.planningService.delete(id).subscribe(clients => {
      this.toastr.success('Planning ' + fid + ' has successfuly been deleted.');
      this.getPlanningData(this.currentCalendarDay);
      forkJoin([
          this.orderService.getSchedulableOrders({userId: this.user.id}),
        ]
      ).subscribe(data => {
        this.setOrders(data[0]);
        if (this.filteredOrders_last) {
          this.applyOrdersFilter(this.filteredOrders_last, 'Enter');
        }
      });
      this.refreshChannel.postMessage('');
    }, error => {
      if (error.code) {
        this.toastr.error(CommonUtils.getTranslation(this.translate, 'ERROR_' + error.code));
        // updates the planning status to remove buttons
        this.updatePlanningStatus(id, Planning.STATUS_PROGRESS);
      } else {
        this.toastr.error('Fail deleting planning ' + fid + '.');
      }
    });
  }

  openEditDialog(id: string) {
    const planning: Planning = this.plannings.find(p => p.id === id);

    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '95em';
    dialogConfig.autoFocus = false;
    dialogConfig.data = {
      planning: planning,
      users: this.users,
      dateFrom: planning.order.dateFrom,
      dateTo: planning.order.dateTo,
    };

    const reference = this.dialog.open(ModifyPlanningComponent, dialogConfig);

    reference.afterClosed().subscribe(
      result => {
        if (result && result.status) {
          planning.user.id = result.user;
          planning.tsStart = result.startHour;
          planning.tsEnd = result.endHour;

          this.planningService.updateUserOrDates(planning).subscribe(
            clients => {
              this.toastr.success('Planning ' + planning.fid + ' has successfuly been updated.');
              this.planningService.updatePlanningsPriority(this.evalPlanningsPriorities(result.planningPriorities, planning)).subscribe(
                res => {
                  this.getAndEvaluatePlannings();
                }
              );
            }, error => {
              if (error.code) {
                this.toastr.error(CommonUtils.getTranslation(this.translate, 'ERROR_' + error.code));
                // updates the planning status to remove buttons
                this.updatePlanningStatus(id, Planning.STATUS_ACCEPTED);
              } else {
                this.toastr.error('Fail updating planning ' + planning.fid + '.');
              }
            });
        }
      }
    );
  }

  private updatePlanningStatus(id: string, status: number) {
    const index: number = this.plannings.findIndex(planning => planning.id === id);
    if (index != -1) {
      this.plannings[index].status = status;
      this.evaluateCalendarEvents(undefined);
      this.updateCalendarUsers(undefined);
    }
  }

  private evaluateCalendarEvents(userId?: string) {
    this.events = [];

    this.plannings.forEach(planning => {
      if (userId && userId != '' && planning.user.id != userId) {
        return;
      } // continue

      const title = this.formatEventTitleForOrder(planning.order);
      const color = this.eventColor(planning.status);

      this.events.push(
        {
          resourceId: planning.user.id,
          title: planning.fid + ' · ' + this.mapStatus(planning.status, this.planningStatuses) + '\n' + title,
          id: planning.id,
          start: new Date(planning.tsStart),
          end: new Date(planning.tsEnd),
          backgroundColor: color,
          borderColor: color,
          textColor: '#fff'
        }
      );
    });
    // this.cdr.detectChanges();
  }

  private formatEventTitleForOrder(order: Order): string {
    let title = '';
    if (!order) {
      return title;
    }
    order.clients.forEach((orderClient, index) => {
      if (index > 0) {
        title = title + '\n\n';
      }
      title = title.concat('· ' + orderClient.client.name + ' - ' + orderClient.location.name);
      orderClient.products.forEach(product => {
        title = title.concat('\n' + '\t' + '- ' + product.product.name + ' (' + product.quantity + ' L)');
      });
    });
    return title;
  }

  private evalPlanningsPriorities(planningPriority: Planning[], planning: Planning): Planning[] {
    const i = planningPriority.findIndex(p => p.id === Constants.DEFAULT_UUID_VALUE);
    if (i != -1) {
      planningPriority[i] = planning;
    }

    const resPlanningPriority: Planning[] = [];
    planningPriority.forEach((p, index) => {
      p.priority = index;
      p.order.chargeOrders = [];
      // p.order.clients = [];
      resPlanningPriority.push(p);
    });

    return resPlanningPriority;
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

  doMenuAction(event: any) {
    if (event.value.includes('refresh')) {
      this.getData();
    }
  }

  private evaluateAndAssignOrderToUser(timestamp: number, evalTime: boolean = false) {
    if (!this.selectedUser) {
      this.toastr.error(CommonUtils.getTranslation(this.translate, 'SELECT_DRIVER_FIRST'));
      this.form.controls['user'].markAsTouched();
      return;
    }

    if (!this.selectedOrder) {
      return;
    }

    const order: Order = this.orders.find(o => o.id == this.selectedOrder);
    console.log(this.selectedOrder);
    console.log(this.orders);
    this.chargeOrderService.getWithOrderId(order.id).subscribe(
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
          this.openNotificationDialog(CommonUtils.getTranslation(this.translate, 'EXPIRES_CANT_SCHEDULE', {value1: idsStr}));
        } else {
          let dialogRef: any = null;
          const selectedDate: Date = new Date(timestamp);
          const isSameDate: boolean = isSameDay(order.date, selectedDate) && isSameMonth(order.date, selectedDate) && isSameYear(order.date, selectedDate);
          if (!isSameDate) {
            dialogRef = this.openIncorrectDateDialog(order.date, selectedDate);
          }

          if (dialogRef) {
            dialogRef.afterClosed().subscribe(
              result => {
                if (result) {
                  this.beforeAssignOrderToUser(selectedDate.getTime(), evalTime);
                }
              }
            );
          } else {
            this.beforeAssignOrderToUser(selectedDate.getTime(), evalTime);
          }
        }
      },
      error => {
        if (!error?.notified) this.toastr.error(error.message === 'ORDER_ALREADY_PLANNED' ? this.translate.instant('ORDER_ALREADY_PLANNED') : this.translate.instant('CALENDAR_LOAD_ERROR'));
      }
    );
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

  beforeAssignOrderToUser(date: number, evalTime: boolean) {
    const user: User = this.users.find(u => u.id === this.selectedUser);
    const order: Order = this.orders.find(o => o.id === this.selectedOrder);
    this.planningService.getPlanningListForDriverAndDate({driverId: user.id, date: date}).subscribe(
      res => {
        // show dialog
        const dialogConfig = new MatDialogConfig();
        dialogConfig.disableClose = false;
        dialogConfig.autoFocus = true;
        dialogConfig.width = '95em';
        dialogConfig.data = {
          text: CommonUtils.getTranslation(this.translate, 'ASSIGN_ORDER_USER', {
            value1: order.fid,
            value2: user.name + ' ' + user.surname
          }),
          selectedDate: date,
          dateFrom: order.dateFrom,
          dateTo: order.dateTo,
          evalTime: evalTime,
          planningForUserAndDate: res
        };

        const reference = this.dialog.open(ConfirmPlanningComponent, dialogConfig);
        reference.afterClosed().subscribe(
          result => {
            if (result && result.status) {
              const tsStart: number = new Date(result.startHour).getTime();
              const tsEnd: number = new Date(result.endHour).getTime();
              this.assignOrderToUser(this.selectedOrder, this.selectedUser, result.notes, tsStart, tsEnd, result.planningPriorities);
            }
          }
        );
      }
    );
  }

  private assignOrderToUser(orderId: string, userId: string, notes: string, tsStart: number, tsEnd: number, planningPriorities: Planning[]) {
    const planning = {
      id: undefined,
      user: {id: userId},
      order: {id: orderId},
      notes: notes,
      status: 0,
      tsStart: tsStart,
      tsEnd: tsEnd
    };

    this.planningService.add(planning).subscribe(
      p => {
        this.toastr.success('Planning has been created successfully');
        this.selectedOrder = undefined;
        this.selectedUser = undefined;
        this.selectedDate = undefined;
        this.orders.splice(this.orders.findIndex(o => o.id === orderId), 1);
        this.setOrders(this.orders);
        if (this.filteredOrders_last) {
          this.applyOrdersFilter(this.filteredOrders_last, 'Enter');
        }
        this.planningService.updatePlanningsPriority(this.evalPlanningsPriorities(planningPriorities, p)).subscribe(
          res => {
            if (!this.filteredUsers_last || this.filteredUsers_last === '') {
              this.selectedUser = '';
            }
            this.getAndEvaluatePlannings();
          }
        );
      },
      error => {
        if (!error?.notified) this.toastr.error(error.message === 'ORDER_ALREADY_PLANNED' ? this.translate.instant('ORDER_ALREADY_PLANNED') : this.translate.instant('CALENDAR_LOAD_ERROR'));
      },
      () => {
        this.refreshChannel.postMessage('');
      }
    );
  }

  private openIncorrectDateDialog(orderDate: number | Date, selectedDate: Date): any {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '35em';
    dialogConfig.data = {
      text: CommonUtils.getTranslation(this.translate, 'SCHEDULE_DATE_MISMATCH',
        {value1: format(orderDate, 'DD/MM/YYYY'), value2: format(selectedDate, 'DD/MM/YYYY')}),
    };

    return this.dialog.open(NotificationComponent, dialogConfig);
  }

  switchView() {
    if (this.showCalendar) {
      this.selectedOrder = null;
      this.toastr.clear();
    }
    this.showCalendar = !this.showCalendar;
    this.cdr.detectChanges();
  }

  displayFn(id?: string): string | undefined {
    const user: User = this.users.find(u => u.id === id);
    if (user) {
      return user.name + ' ' + user.surname;
    }
  }

  filterUser(value: string): User[] {
    const filterValue = value.toLowerCase();
    this.filteredUsers_last = filterValue;
    return this.users.filter(option => option.name.toLowerCase().includes(filterValue));
  }

  startFilter() {
    this.userlist = this.form.controls['user'].valueChanges.pipe(
      startWith(''),
      map(value => this.filterUser(value))
    );
  }

  revalidateField(field: string) {
    this.form.controls[field].markAsUntouched();
  }

  private updateCalendarUsers(user: User) {
    this.resources = [];
    if (user) {
      this.resources.push({id: user.id, title: user.name + ' ' + user.surname});
    } else {
      this.filteredUsers.forEach(u => this.resources.push({id: u.id, title: u.name + ' ' + u.surname}));
    }
  }

  eventClick(event: any) {
    const planning = this.plannings.find(p => p.id === event.event.id);

    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '95em';
    dialogConfig.autoFocus = false;
    dialogConfig.data = {
      user: this.user,
      planning: planning,
      orderStatuses: this.orderStatuses,
      planningStatuses: this.planningStatuses
    };

    const reference = this.dialog.open(PlanningDetailsAndActionsComponent, dialogConfig);

    reference.afterClosed().subscribe(
      result => {
        if (result && result.status) {
          if (result.action === 'edit') {
            this.openEditDialog(planning.id);
          }
          if (result.action === 'delete') {
            this.beforeRemove(planning.id, planning.fid);
          }
          if (result.action === 'send') {
            this.beforeSend(planning.id, planning.fid);
          }
        }
      }
    );
  }

  selectOrder(orderId: string) {
    this.assignChannel.postMessage(orderId);
    this.selectedOrder = orderId;
    this.toastr.clear();

    // if (!this.selectedDate) {
    const toastConfig = {
      timeOut: 0,
      extendedTimeOut: 0,
      tapToDismiss: true,
      positionClass: 'toast-top-full-width'
    };

    const message = this.formatEventTitleForOrder(this.orders.find(o => o.id === orderId));
    this.toastr.info(message, 'Order selected', toastConfig);
    // this.showCalendar = !this.showCalendar;
    // this.cdr.detectChanges();
    // } else {
    //   this.evaluateAndAssignOrderToUser(this.selectedDate.getTime(), true);
    // }
  }

  dateClick(event: any) {
    this.selectedUser = event.resource.id;
    this.toastr.clear();

    // if (!this.selectedOrder) {
    //   const toastConfig = {
    //     timeOut: 0,
    //     extendedTimeOut: 0,
    //     tapToDismiss: false,
    //     positionClass: 'toast-top-full-width',
    //     closeButton: true
    //   };
    //
    //   this.toastr.info(event.date, 'Date selected', toastConfig);
    // this.showCalendar = !this.showCalendar;
    // this.cdr.detectChanges();
    //   this.selectedDate = new Date(event.dateStr);
    // } else {
    this.evaluateAndAssignOrderToUser(new Date(event.dateStr).getTime(), true);
    // }
  }

  ngOnDestroy(): void {
    this.planningRequest?.unsubscribe();
    this.languageSubscription?.unsubscribe();
    this.assignChannel.close();
    this.refreshChannel.close();
    this.toastr.clear();
  }

  updateUsers() {
    const group = this.driverGroups.find(dg => dg.name === this.selectedGroup);
    this.selectedUsers = this.users.filter(user => !group || group.users.some(member => member.id === user.id)).map(user => user.id);
    this.updateCalendarUsers2();
  }

  updateCalendarUsers2() {
    if (!this.selectedUsers) {
      return;
    }

    this.resources = this.users.filter(user => this.selectedUsers.includes(user.id))
      .map(user => ({id: user.id, title: user.name + ' ' + user.surname}));
    this.cdr.markForCheck();
  }

  eventColor(status: number | string): string {
    const palette = ['#476580', '#087f75', '#756197', '#a66024', '#ad4053', '#397b59'];
    const index = this.planningStatuses?.findIndex(item => String(item.id) === String(status)) ?? 0;
    return palette[Math.max(0, index) % palette.length];
  }
}
