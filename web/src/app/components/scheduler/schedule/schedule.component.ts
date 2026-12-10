import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
  ViewEncapsulation
} from '@angular/core';
import {format, isAfter, isBefore, isSameDay, isSameMonth, isSameYear, subDays} from 'date-fns-legacy';
import {forkJoin, Subject} from 'rxjs';
import {CalendarEvent, CalendarEventAction, CalendarEventTimesChangedEvent} from 'angular-calendar';
import {Planning} from '../../../model/planning.model';
import {Order} from '../../../model/order.model';
import {ActivatedRoute, Router} from '@angular/router';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {ToastrService} from 'ngx-toastr';
import {StatusService} from '../../../services/status.service';
import {UserService} from '../../../services/user.service';
import {PlanningService} from '../../../services/planning.service';
import {OrderService} from '../../../services/order.service';
import {AuthorizationService} from '../../../services/authorization.service';
import {Status} from '../../../model/status.model';
import {User} from '../../../model/user.model';
import {Constants} from '../../../common/constants';
import {CommonUtils} from '../../../common/common.utils';
import {NotificationComponent} from '../../../dialog/notification/notification.component';
import {ChargeOrder} from '../../../model/chargeOrder.model';
import {ConfirmPlanningComponent} from '../../../dialog/confirm-planning/confirm-planning.component';
import {ConfirmActionComponent} from '../../../dialog/confirm-action/confirm-action.component';
import {ModifyPlanningComponent} from '../../../dialog/modify-planning/modify-planning.component';
import {TranslateService} from '@ngx-translate/core';
import {ChargeOrderService} from '../../../services/charge-order.service';
import {PlanningCommons} from '../../planning/planning.common';
import {DomSanitizer} from '@angular/platform-browser';
import {PlanningTask} from '../../../model/planningTask.model';

const colors: any = {
  red: {
    primary: '#ad2121',
    secondary: '#FAE3E3'
  },
  blue: {
    primary: '#1e90ff',
    secondary: '#D1E8FF'
  },
  yellow: {
    primary: '#e3bc08',
    secondary: '#FDF1BA'
  }
};

@Component({
  standalone: false,
  selector: 'app-schedule',
  templateUrl: './schedule.component.html',
  styleUrls: ['./schedule.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ScheduleComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;

  dateFormat = format;
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  formatDateTime = CommonUtils.formatDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;

  @ViewChild('modalContent', { static: false }) modalContent: TemplateRef<any>;
  selectorOrder: string = '.orders_list';
  windowsize: string;

  view: string = 'week';
  viewDate: Date = new Date();

  // modalData: {
  //   action: string;
  //   event: CalendarEvent;
  // };

  editAction: CalendarEventAction =
    {
      label: '<i class="fas fa-edit"></i>',
      onClick: ({event}: { event: CalendarEvent }): void => {
        this.handleEvent('Edited', event);
      }
    };

  deleteAction: CalendarEventAction =
    {
      label: '<i class="fas fa-trash-alt"></i>',
      onClick: ({event}: { event: CalendarEvent }): void => {
        this.handleEvent('Deleted', event);
      }
    };

  refresh: Subject<any> = new Subject();
  events: CalendarEvent[] = [];

  // events: CalendarEvent[] = [
  //   {
  //     start: subDays(startOfDay(new Date()), 1),
  //     end: addDays(new Date(), 1),
  //     title: 'A 3 day event',
  //     color: colors.red,
  //     actions: this.actions
  //   },
  //   {
  //     start: startOfDay(new Date()),
  //     title: 'An event with no end date',
  //     color: colors.yellow,
  //     actions: this.actions
  //   },
  //   {
  //     start: subDays(endOfMonth(new Date()), 3),
  //     end: addDays(endOfMonth(new Date()), 3),
  //     title: 'A long event that spans 2 months',
  //     color: colors.blue
  //   },
  //   {
  //     start: addHours(startOfDay(new Date()), 2),
  //     end: new Date(),
  //     title: 'A draggable and resizable event',
  //     color: colors.yellow,
  //     actions: this.actions,
  //     resizable: {
  //       beforeStart: true,
  //       afterEnd: true
  //     },
  //     draggable: true
  //   }
  // ];

  activeDayIsOpen: boolean = false;

  orderStatuses: Status[];
  planningStatuses: Status[];
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  filteredOrders_full: Order[] = [];
  users: User[] = [];
  filteredUsers: User[] = [];
  plannings: Planning[] = [];
  filteredUsers_last: string = null;
  filteredOrders_last: string = null;

  selectedOrder: string;
  selectedUser: string;

  loading: boolean = true;

  constructor(
    private _sanitizer: DomSanitizer,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef,
    private authorizationService: AuthorizationService,
    private dialog: MatDialog,
    private toastr: ToastrService, vcr: ViewContainerRef,
    private route: ActivatedRoute, private router: Router,
    private orderService: OrderService,
    private userService: UserService,
    private planningService: PlanningService,
    private statusService: StatusService,
    private chargeOrderService: ChargeOrderService
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    //this.toastr.setRootViewContainerRef(vcr);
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
      let multiFilter: string[] = filter.split('+');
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
      let multiFilter: string[] = filter.split('+');
      let filterArray: any[] = new Array(multiFilter.length);

      multiFilter.forEach((filterValue, index) => {
        let res: Order[] = [];
        filterValue = filterValue.trim();

        this.orders.forEach(order => {
          if (filterValue.startsWith('>') || filterValue.startsWith('<') || filterValue.startsWith('!')) {
            let operator: string = filterValue.charAt(0);
            let operands: string[] = filterValue.substring(1, filterValue.length).split('/');
            let today = CommonUtils.getStartOfDate(operands[0], operands[1], operands[2]);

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

      this.filteredOrders = filterResult.slice(0, 20);
      this.filteredOrders_full = filterResult;
      filterArray = null;
      filterResult = null;
      this.cdr.detectChanges();
    });
  }

  ngOnInit(): void {
    this.windowsize = window.innerWidth * 0.82 + 'px';
    this.user = this.authorizationService.getCurrentUser();
    this.getData();
  }

  private getData() {
    this.loading = true;
    let dateEnd = new Date();
    let dateStart = subDays(dateEnd, 29);
    forkJoin(
      this.orderService.getSchedulableOrders({userId: this.user.id}),
      this.statusService.get('order'),
      this.userService.getDrivers(),
      this.statusService.get('planning'),
      this.planningService.getForUser({userId: this.user.id, start: dateStart, end: dateEnd})
    ).subscribe(data => {
      this.orders = data[0];
      this.orderStatuses = data[1];
      this.filteredOrders = this.orders.slice(0, 20);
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
      this.evaluateCalendarEvents();
      this.loading = false;
      this.cdr.detectChanges();
    });
  }

  private getAndEvaluatePlannings() {
    let dateEnd = new Date();
    let dateStart = subDays(dateEnd, 29);
    this.planningService.getForUser({userId: this.user.id, start: dateStart, end: dateEnd}).subscribe(
      plannings => {
        this.plannings = plannings;
        this.evaluateCalendarEvents();
        this.cdr.detectChanges();
      }
    );
  }

  private isValidUserAndOrder(): boolean {
    if (!this.selectedUser && !this.selectedOrder) {
      this.openNotificationDialog(CommonUtils.getTranslation(this.translate, 'SELECT_DRIVER_ORDER_FIRST'));
      return false;
    }
    if (!this.selectedUser) {
      this.openNotificationDialog(CommonUtils.getTranslation(this.translate, 'SELECT_DRIVER_FIRST'));
      return false;
    }
    if (!this.selectedOrder) {
      this.openNotificationDialog(CommonUtils.getTranslation(this.translate, 'SELECT_ORDER_FIRST'));
      return false;
    }
    return true;
  }

  dayClicked({date, events}: { date: Date; events: CalendarEvent[] }): void {
    if (!this.isValidUserAndOrder()) {
      return;
    }

    this.evaluateAndAssignOrderToUser(date.getTime());
  }

  dayHeaderClicked(event: any) {
    if (!this.isValidUserAndOrder()) {
      return;
    }

    this.evaluateAndAssignOrderToUser(event.day.date);
  }

  hourSegmentClicked(event: any) {
    if (!this.isValidUserAndOrder()) {
      return;
    }

    this.evaluateAndAssignOrderToUser(new Date(event.date).getTime(), true);
  }

  private evaluateAndAssignOrderToUser(timestamp: number, evalTime: boolean = false) {
    let order: Order = this.orders.find(o => o.id === this.selectedOrder);
    this.chargeOrderService.getWithOrderId(order.id).subscribe(
      chargeOrders => {
        let expired: boolean = false;
        let orderIdExpired: string[] = [];
        chargeOrders.forEach(chargeOrder => {
          if (chargeOrder.status === ChargeOrder.STATUS_EXPIRED) {
            expired = true;
            orderIdExpired.push(chargeOrder.fid);
          }
        });

        if (expired) {
          let idsStr: string = orderIdExpired.join(', ');
          this.openNotificationDialog(CommonUtils.getTranslation(this.translate, 'EXPIRES_CANT_SCHEDULE', {value1: idsStr}));
        } else {
          let dialogRef: any = null;
          let order: Order = this.orders.find(o => o.id === this.selectedOrder);
          let selectedDate: Date = new Date(timestamp);
          let isSameDate: boolean = isSameDay(order.date, selectedDate) && isSameMonth(order.date, selectedDate) && isSameYear(order.date, selectedDate);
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
        if (!error?.notified) this.toastr.error('Planning has not been created');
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

  eventTimesChanged({
                      event,
                      newStart,
                      newEnd
                    }: CalendarEventTimesChangedEvent): void {
    event.start = newStart;
    event.end = newEnd;
    this.handleEvent('Dropped or resized', event);
    this.refresh.next(undefined);
  }

  modalData: {action: string; event: CalendarEvent};

  handleEvent(action: string, event: CalendarEvent): void {
    this.modalData = {action, event};
    if (action === 'Clicked') {
      let planning: Planning = this.plannings.find(p => p.id === event.id);
      this.viewPlanning(planning.id);
    }
    if (action === 'Deleted') {
      let planning: Planning = this.plannings.find(p => p.id === event.id);
      this.beforeRemove(planning.id, planning.fid);
    }
    if (action === 'Edited') {
      let planning: Planning = this.plannings.find(p => p.id === event.id);
      this.openEditDialog(planning.id);
    }
  }

  // addEvent(): void {
  //   this.events.push({
  //     title: 'New event',
  //     start: startOfDay(new Date()),
  //     end: endOfDay(new Date()),
  //     color: colors.red,
  //     draggable: true,
  //     resizable: {
  //       beforeStart: true,
  //       afterEnd: true
  //     }
  //   });
  //   this.refresh.next(undefined);
  // }

  doMenuAction(event: any) {
    if (event.value.includes('refresh')) {
      this.getData();
    }
  }

  evalDriverSelectedStyle(userId: string): any {
    if (this.selectedUser === userId) {
      return {'cursor': 'pointer', 'background': 'lightgrey'};
    } else {
      return {'cursor': 'pointer'};
    }
  }

  evalOrderSelected(orderId: string) {
    if (this.selectedOrder === orderId) {
      return {'background': 'lightgrey', 'padding-top': '10px', 'margin-top': '0px'};
    } else {
      return {'cursor': 'pointer', 'padding-top': '10px', 'margin-top': '0px'};
    }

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
    let user: User = this.users.find(u => u.id === this.selectedUser);
    let order: Order = this.orders.find(o => o.id === this.selectedOrder);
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
              let tsStart: number = new Date(result.startHour).getTime();
              let tsEnd: number = new Date(result.endHour).getTime();
              this.assignOrderToUser(this.selectedOrder, this.selectedUser, result.notes, tsStart, tsEnd, result.planningPriorities);
              this.selectedUser = undefined;
              this.selectedOrder = undefined;
            }
          }
        );
      }
    );
  }

  private assignOrderToUser(orderId: string, userId: string, notes: string, tsStart: number, tsEnd: number, planningPriorities: Planning[]) {
    let planning = {
      id: undefined,
      user: {id: userId},
      order: {id: orderId},
      notes: notes,
      status: 0,
      tsStart: tsStart,
      tsEnd: tsEnd
    };

    this.planningService.add(planning).subscribe(
      planning => {
        this.toastr.success('Planning has been created successfully');
        this.orders.splice(this.orders.findIndex(o => o.id === orderId), 1);
        this.filteredOrders = this.orders.slice(0, 20);
        if (this.filteredOrders_last) {
          this.applyOrdersFilter(this.filteredOrders_last, 'Enter');
        }
        this.planningService.updatePlanningsPriority(this.evalPlanningsPriorities(planningPriorities, planning)).subscribe(
          res => {
            this.getAndEvaluatePlannings();
          }
        );
      },
      error => {
        if (!error?.notified) this.toastr.error('Planning has not been created');
      }
    );
  }

  private evalPlanningsPriorities(planningPriority: Planning[], planning: Planning): Planning[] {
    let i = planningPriority.findIndex(p => p.id === Constants.DEFAULT_UUID_VALUE);
    if (i != -1) {
      planningPriority[i] = planning;
    }

    let resPlanningPriority: Planning[] = [];
    planningPriority.forEach((p, index) => {
      p.priority = index;
      p.order.chargeOrders = [];
      // p.order.clients = [];
      resPlanningPriority.push(p);
    });

    return resPlanningPriority;
  }

  private evaluateCalendarEvents(userId?: string) {
    this.events = [];
    this.plannings.forEach(planning => {
      if (userId && userId != '' && planning.user.id != userId) {
        return;
      } // continue

      // discard display older than 2 weekss

      let actions: CalendarEventAction[] = [];
      if (PlanningCommons.isPlanningEditable(planning, this.user)) {
        actions.push(this.editAction);
      }

      if (PlanningCommons.isPlanningDeletable(planning, this.user)) {
        actions.push(this.deleteAction);
      }

      let clientNames: string[] = [];
      planning.planningTasks.forEach(pt => {
        if (pt.type === PlanningTask.TYPE_LOAD) {
          return;
        } //continue
        if (clientNames.findIndex(v => v === pt.clientName) === -1) {
          clientNames.push(pt.clientName);
        }
      });

      this.events.push(
        {
          id: planning.id,
          start: new Date(planning.tsStart),
          end: new Date(planning.tsEnd),
          title: planning.order.fid + ' - ' + planning.user.name + ' ' + planning.user.surname + ' (' + planning.fid + ')',
          color: colors.red,
          actions: actions,
          meta: {
            orderFid: planning.order.fid,
            planningFid: planning.fid,
            driver: planning.user.name + ' ' + planning.user.surname,
            clientNames: clientNames,
          }
        }
      );
    });
  }

  evalDriverSelection(id: string) {
    if (this.selectedUser === id) {
      this.selectedUser = undefined;
      this.evaluateCalendarEvents(undefined);
      this.cdr.detectChanges();
      return;
    }

    this.selectedUser = id;
    this.evaluateCalendarEvents(id);
    this.cdr.detectChanges();
  }

  beforeRemove(id: string, fid: string) {
    let ids: string[] = [];
    let fids: string[] = [];
    ids.push(id);
    fids.push(fid);
    this.openRemoveConfirmDialog(ids, fids);
  }

  openRemoveConfirmDialog(ids: string[], fids: string[]) {
    let entity: string = CommonUtils.getTranslation(this.translate, 'WORK_ORDER');
    let verb: string = CommonUtils.getTranslation(this.translate, 'DELETE');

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
      this.getData();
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

  private updatePlanningStatus(id: string, status: number) {
    let index: number = this.plannings.findIndex(planning => planning.id === id);
    if (index != -1) {
      this.plannings[index].status = status;
      this.evaluateCalendarEvents(undefined);
      this.cdr.detectChanges();
    }
  }

  openEditDialog(id: string) {
    let planning: Planning = this.plannings.find(p => p.id === id);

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

  viewPlanning(id: string) {
    this.router.navigate(['/plannings/' + id + '/view']);
  }

  onScrollOrders() {
    if (this.filteredOrders_full.length > 0) {
      this.filteredOrders = this.filteredOrders_full.slice(0, this.filteredOrders_full.length + 20);
    } else {
      this.filteredOrders = this.orders.slice(0, this.filteredOrders.length + 20);
    }
    this.cdr.detectChanges();
  }

  getWindowSize() {
    return this._sanitizer.bypassSecurityTrustStyle('--windowsize : ' + this.windowsize);
  }

  getEventContent(dayEvent) {
    let htmlContent: string =
      '<div class="cal-event-text-bold">' + CommonUtils.getTranslation(this.translate, 'ORDER') + '</div>' +
      '<div class="cal-event-text-margin">' + dayEvent.event.meta.orderFid + '</div>' +
      '<div class="cal-event-text-bold">' + CommonUtils.getTranslation(this.translate, 'WORK_ORDER') + '</div>' +
      '<div class="cal-event-text-margin">' + dayEvent.event.meta.planningFid + '</div>' +
      '<div class="cal-event-text-bold">' + CommonUtils.getTranslation(this.translate, 'DRIVER') + '</div>' +
      '<div class="cal-event-text-margin">' + dayEvent.event.meta.driver + '</div>';

    if (dayEvent.event.meta.clientNames.length == 0) {
      return htmlContent;
    }

    htmlContent = htmlContent.concat('<div class="cal-event-text-bold">' + CommonUtils.getTranslation(this.translate, 'CLIENTS') + '</div>');
    dayEvent.event.meta.clientNames.forEach(client => {
      htmlContent = htmlContent.concat('<div class="cal-event-text-margin">' + dayEvent.event.meta.clientNames + '</div>');
    });

    return htmlContent;
  }
}
