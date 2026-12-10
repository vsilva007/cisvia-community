import {AfterContentChecked, AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, DoCheck, OnChanges, OnInit, SimpleChanges} from '@angular/core';
import {DndDropEvent} from 'ngx-drag-drop';
import {Constants} from '../../../common/constants';
import {User} from '../../../model/user.model';
import {CommonUtils} from '../../../common/common.utils';
import {ChargeOrder} from '../../../model/chargeOrder.model';
import {ChargeOrderService} from '../../../services/charge-order.service';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {ActivatedRoute, Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {AuthorizationService} from '../../../services/authorization.service';
import {forkJoin} from 'rxjs';
import {Status} from '../../../model/status.model';
import {StatusService} from '../../../services/status.service';
import {OrderService} from '../../../services/order.service';
import {Order} from '../../../model/order.model';
import {TranslateService} from '@ngx-translate/core';
import {Product} from '../../../model/product.model';
import {ProductService} from '../../../services/product.service';
import {format, isAfter, isBefore, isSameDay, isSameMonth, isSameYear, isWithinRange} from 'date-fns-legacy';
import {OrderProduct} from '../../../model/orderProduct.model';
import {ConfirmChargeOrderAssignationComponent} from '../../../dialog/confirm-charge-order-assignation/confirm-charge-order-assignation.component';
import {ChargeOrderProduct} from '../../../model/chargeOrderProduct.model';
import {OrderClient} from '../../../model/orderClient.model';

@Component({
  standalone: false,
  selector: 'app-bulk-charge-order',
  templateUrl: './bulk-charge-order.component.html',
  styleUrls: ['./bulk-charge-order.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BulkChargeOrderComponent implements OnInit, AfterViewInit, OnChanges, DoCheck, AfterContentChecked {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  public user: User;

  dateFormat = format;
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  formatDateTime = CommonUtils.formatDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;

  products: Product[] = [];
  chargeOrderStatuses: Status[];
  orderStatuses: Status[];
  chargeOrders: ChargeOrder[] = [];
  orders: Order[] = [];
  filteredChargeOrders: ChargeOrder[] = [];
  filteredOrders: Order[] = [];
  filteredChargeOrders_full: ChargeOrder[] = [];
  filteredOrders_full: Order[] = [];
  filteredChargeOrders_last: string = null;
  filteredOrders_last: string = null;

  loading = true;
  selectorOrder = '.order-panel';
  selectorCO = '.charge-order-panel';

  ngDoCheck(): void {
    // console.log('ngDoCheck');
  }

  ngOnChanges(changes: SimpleChanges): void {
    // console.log('ngOnChanges');
  }

  ngAfterContentChecked(): void {
    // console.log('ngAfterContentChecked');
  }

  constructor(
    private translate: TranslateService,
    private cdr: ChangeDetectorRef,
    private authorizationService: AuthorizationService,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private route: ActivatedRoute, private router: Router,
    private chargeOrderService: ChargeOrderService,
    private orderService: OrderService,
    private productService: ProductService,
    private statusService: StatusService
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  applyChargeOrdersFilter(filterValue: string, key: string) {
    if (filterValue.length > 0 && key && !key.includes('Enter') && !key.includes('Escape')) {
      return;
    }
    if (key.includes('Escape')) {
      filterValue = '';
    }
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // Datasource defaults to lowercase matches
    this.filterChargeOrdersData(filterValue);
    this.filteredChargeOrders_last = filterValue;
  }

  private filterChargeOrdersData(filter: string) {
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
          } else if (this.mapStatus(chargeOrder.status, this.chargeOrderStatuses).includes(filterValue)) {
            res.push(chargeOrder);
          } else if (this.formatDateTime(new Date(chargeOrder.expiration)).includes(filterValue)) {
            res.push(chargeOrder);
          } else if (chargeOrder.order.fid && chargeOrder.order.fid.toLowerCase().includes(filterValue)) {
            res.push(chargeOrder);
          } else {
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

      this.filteredChargeOrders = filterResult.slice(0, 20);
      this.filteredChargeOrders_full = filterResult;
      filterArray = null;
      filterResult = null;
      this.cdr.detectChanges();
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

  ngOnInit() {
    this.user = this.authorizationService.getCurrentUser();
    this.getData();
  }

  ngAfterViewInit() {
    this.cdr.detach();
  }

  private getData() {
    this.loading = true;
    this.cdr.detectChanges();
    forkJoin(
      this.chargeOrderService.getAssignableChargeOrders({userId: this.user.id}),
      this.orderService.getAssignableOrders({userId: this.user.id}),
      this.productService.get(),
      this.statusService.get('chargeOrder'),
      this.statusService.get('order')
    ).subscribe(data => {
      this.chargeOrders = data[0];
      this.orders = data[1];
      this.products = data[2];
      this.chargeOrderStatuses = data[3];
      this.orderStatuses = data[4];
      this.filteredChargeOrders = this.chargeOrders.slice(0, 20);
      if (this.filteredChargeOrders_last) {
        this.applyChargeOrdersFilter(this.filteredChargeOrders_last, 'Enter');
      }
      this.filteredOrders = this.orders.slice(0, 20);
      if (this.filteredOrders_last) {
        this.applyOrdersFilter(this.filteredOrders_last, 'Enter');
      }
      this.loading = false;
      this.cdr.detectChanges();
    });
  }

  doMenuAction(event: any) {
    if (event.value.includes('refresh')) {
      this.getData();
    }
  }

  headerEvent(event: any) {
    if (event.includes('mouseEnter')) {
      setTimeout(() => this.cdr.detectChanges(), 10);
    }
    if (event.includes('mouseLeave')) {
      setTimeout(() => this.cdr.detectChanges(), 10);
    }
  }

  // onDragStart(event:DragEvent) {
  //   console.log("drag started", event);
  // }
  //
  // onDragEnd(event:DragEvent) {
  //   console.log("drag ended", event);
  // }
  //
  // onDraggableCopied(event:DragEvent) {
  //   console.log("draggable copied", event);
  // }
  //
  // onDraggableLinked(event:DragEvent) {
  //   console.log("draggable linked", event);
  // }
  //
  // onDraggableMoved(event:DragEvent) {
  //   console.log("draggable moved", event);
  // }
  //
  // onDragCanceled(event:DragEvent) {
  //   console.log("drag cancelled", event);
  // }
  //
  // onDragover(event:DragEvent) {
  //   console.log("dragover", event);
  //   console.log(event.target);
  // }

  onDrop(event: DndDropEvent) {
    let el = Object.create(HTMLElement.prototype, {});
    el = event.event.target as HTMLElement;
    const orderId: string = el.closest('section').id;
    const chargeOrderId: string = event.data;

    forkJoin(
      this.orderService.getById({id: orderId}),
      this.chargeOrderService.getById({id: chargeOrderId})
    ).subscribe(
      data => {
        const order: Order = data[0];
        const chargeOrder: ChargeOrder = data[1];

        // this.orderService.evaluateProductQuantities(order.id, chargeOrder).subscribe(orderClients => {
        let matchFound = false;
        const productMatch: { matchResult: { orderProduct: OrderProduct, match }[], surplus: number } = this.productMatch(chargeOrder, order);
        const productUnmatch: { unmatchResult: { chargeOrderProduct: ChargeOrderProduct }[] } = this.productUnmatch(chargeOrder, order);
        const surplus: number = this.getChargeOrderTotalQuantity(order.clients, chargeOrder) - this.getOrderTotalPendingQuantity(order.clients, chargeOrder);

        productMatch.matchResult.forEach(res => {
          if (res.match) {
            matchFound = true;
            return;
          }
        });

        let optimalMismatch = false;
        if (chargeOrder.optimalUseDate > order.dateFrom) {
          optimalMismatch = true;
        }

        const caeMatch: boolean = this.caeMatch(chargeOrder, order);
        const terminalMatch: boolean = this.terminalMatch(chargeOrder, order);
        const dateMatch: boolean = this.dateMatch(chargeOrder, order);
        const unmatchFound: boolean = productUnmatch.unmatchResult.length > 0;

        if (!caeMatch || !terminalMatch || !dateMatch || !matchFound || surplus > 0 || unmatchFound || optimalMismatch) {
          // show dialog
          const dialogConfig = new MatDialogConfig();
          dialogConfig.disableClose = false;
          dialogConfig.autoFocus = true;
          dialogConfig.width = '35em';
          dialogConfig.data = {
            caeMatch: caeMatch,
            terminalMatch: terminalMatch,
            dateMatch: dateMatch,
            matchFound: matchFound,
            unmatchFound: unmatchFound,
            productUnmatch: productUnmatch,
            surplus: surplus,
            optimalMismatch: optimalMismatch,
          };

          const reference = this.dialog.open(ConfirmChargeOrderAssignationComponent, dialogConfig);
          reference.afterClosed().subscribe(
            result => {
              if (result) {
                this.assignOrderToChargeOrder(chargeOrder, order);
              }
            }
          );
        } else {
          this.assignOrderToChargeOrder(chargeOrder, order);
        }
        // });

      },
      error => !error?.notified && this.toastr.error('Error assigning chargeOrder ' + chargeOrderId + ' to order ' + orderId)
    );
  }

  private getOrderTotalPendingQuantity(clients: OrderClient[], chargeOrder: ChargeOrder): number {
    let sum = 0;
    if (!clients) {
      return 0;
    }
    if (!chargeOrder) {
      return 0;
    }
    clients.forEach(client => {
      client.products.forEach(p => {
        chargeOrder.products.forEach(cop => {
          if (p.product.id === cop.product.id) {
            sum += (p.quantity - p.matchedQuantity);
          }
        });
      });
    });
    return sum;
  }

  private getChargeOrderTotalQuantity(clients: OrderClient[], chargeOrder: ChargeOrder): number {
    let sum = 0;
    if (!clients) {
      return 0;
    }
    if (!chargeOrder) {
      return 0;
    }
    const copIdsProcessed: string[] = [];
    chargeOrder.products.forEach(cop => {
      clients.forEach(client => {
        client.products.forEach(p => {
          if (p.product.id === cop.product.id && (-1 === copIdsProcessed.findIndex(id => id === cop.id))) {
            sum += cop.quantity;
            copIdsProcessed.push(cop.id);
          }
        });
      });
    });
    return sum;

    // let sum: number = 0;
    // if (!chargeOrder) return 0;
    // chargeOrder.products.forEach(p => sum += p.quantity);
    // return sum;
  }

  caeMatch(chargeOrder: ChargeOrder, order: Order): boolean {
    if (!chargeOrder) {
      return true;
    }
    if (!order) {
      return true;
    }
    if (!order.cae) {
      return true;
    }
    return (chargeOrder.cae.id === order.cae.id);
  }

  terminalMatch(chargeOrder: ChargeOrder, order: Order): boolean {
    if (!chargeOrder) {
      return true;
    }
    if (!order) {
      return true;
    }
    if (!order.terminal) {
      return true;
    }
    return (chargeOrder.terminal.id === order.terminal.id);
  }

  productMatch(chargeOrder: ChargeOrder, order: Order): { matchResult: { orderProduct: OrderProduct, match }[], surplus: number } {
    if (!chargeOrder) {
      return;
    }
    if (!order) {
      return;
    }
    if (!order.clients) {
      return;
    }

    const matchArray: { orderProduct: OrderProduct, match: boolean }[] = [];
    order.clients.forEach(client => {
      client.products.forEach(op => {
        if (!op.matched) {
          matchArray.push({orderProduct: op, match: false});
        }
      });
    });

    const chargeOrderProductsArray: { productId: string, pendingQuantity: number }[] = new Array(chargeOrder.products.length);
    chargeOrder.products.forEach(cop => {
      chargeOrderProductsArray.push({productId: cop.product.id, pendingQuantity: cop.quantity});
    });

    let surplus = 0;
    matchArray.forEach((match, index) => {
      const orderProductPendingQuantity = match.orderProduct.quantity - match.orderProduct.matchedQuantity;
      chargeOrderProductsArray.forEach(cop => {
        if (cop.productId === match.orderProduct.product.id) {
          matchArray[index].match = true;
          cop.pendingQuantity = cop.pendingQuantity - orderProductPendingQuantity;
          surplus = surplus + cop.pendingQuantity;
          return;
        }
      });
    });
    return {matchResult: matchArray, surplus: surplus};
  }

  productUnmatch(chargeOrder: ChargeOrder, order: Order): { unmatchResult: { chargeOrderProduct: ChargeOrderProduct }[] } {
    if (!chargeOrder) {
      return;
    }
    if (!order) {
      return;
    }
    if (!order.clients) {
      return;
    }

    const unmatchArray: { chargeOrderProduct: ChargeOrderProduct }[] = [];
    chargeOrder.products.forEach(cop => {
      let notFound = true;
      order.clients.forEach(client => {
        client.products.forEach(op => {
          if (op.product.id === cop.product.id) {
            notFound = false;
            return;
          }
        });
        if (!notFound) {
          return;
        }
      });
      if (notFound) {
        unmatchArray.push({chargeOrderProduct: cop});
      }
    });

    return {unmatchResult: unmatchArray};
  }

  private dateMatch(chargeOrder: ChargeOrder, order: Order): boolean {
    if (!chargeOrder) {
      return true;
    }
    if (!order) {
      return true;
    }

    return isWithinRange(chargeOrder.expiration, order.dateFrom, order.dateTo) || chargeOrder.expiration >= order.dateTo;
  }

  private assignOrderToChargeOrder(chargeOrder: ChargeOrder, order: Order) {
    chargeOrder.order = order;
    chargeOrder.order.chargeOrders = [];
    // chargeOrder.order.clients = [];
    this.chargeOrderService.update(chargeOrder).subscribe(
      next => {
        this.toastr.success('Charge Order ' + chargeOrder.fid + ' assigned to order ' + order.fid + ' successfully');
        this.chargeOrders.splice(this.chargeOrders.findIndex(co => co.id === chargeOrder.id), 1);
        this.filteredChargeOrders.splice(this.filteredChargeOrders.findIndex(co => co.id === chargeOrder.id), 1);
        this.orderService.getById({id: order.id}).subscribe(res => {
          if (res.status === Order.STATUS_READY || res.status === Order.STATUS_PLANIFIED) {
            this.orders.splice(this.orders.findIndex(o => o.id === order.id), 1);
            this.filteredOrders.splice(this.filteredOrders.findIndex(o => o.id === order.id), 1);
          } else {
            this.orders[this.orders.findIndex(o => o.id === order.id)] = res;
            this.filteredOrders[this.filteredOrders.findIndex(o => o.id === order.id)] = res;
          }
          this.cdr.detectChanges();
        });
      },
      error => {
        if (!error?.notified) this.toastr.error('Error assigning chargeOrder ' + chargeOrder.fid + ' to order ' + order.fid);
      }
    );
  }

  trackByProductName(index, product) {
    return product.id;
  }

  detectChanges() {
    setTimeout(() => {
      this.cdr.detectChanges();
    });
  }

  onScrollChargeOrders() {
    if (this.filteredChargeOrders_full.length > 0) {
      this.filteredChargeOrders = this.filteredChargeOrders_full.slice(0, this.filteredChargeOrders_full.length + 20);
    } else {
      this.filteredChargeOrders = this.chargeOrders.slice(0, this.filteredChargeOrders.length + 20);
    }

    this.cdr.detectChanges();
  }

  onScrollOrders() {
    if (this.filteredOrders_full.length > 0) {
      this.filteredOrders = this.filteredOrders_full.slice(0, this.filteredOrders_full.length + 20);
    } else {
      this.filteredOrders = this.orders.slice(0, this.filteredOrders.length + 20);
    }
    this.cdr.detectChanges();
  }
}
