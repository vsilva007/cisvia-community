import {concatMap, defer, finalize, last, range, take, tap} from 'rxjs';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ChangeDetectorRef, Component, DestroyRef, inject, OnInit} from '@angular/core';
import {forkJoin} from 'rxjs';
import {CaeService} from '../../../services/cae.service';
import {Location as BrowserLocation} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {Product} from '../../../model/product.model';
import {Terminal} from '../../../model/terminal.model';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {Order} from '../../../model/order.model';
import {OrderService} from '../../../services/order.service';
import {ActivatedRoute, Router} from '@angular/router';
import {TerminalService} from '../../../services/terminal.service';
import {Cae} from '../../../model/cae.model';
import {ProductService} from '../../../services/product.service';
import {ChargeOrderService} from '../../../services/charge-order.service';
import {Provider} from '../../../model/provider.model';
import {ProviderService} from '../../../services/provider.service';
import {ChargeOrder} from '../../../model/chargeOrder.model';
import {Constants} from '../../../common/constants';
import {CommonUtils} from '../../../common/common.utils';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatStepper} from '@angular/material/stepper';
import {AttachOrderComponent} from '../../../dialog/attach-order/attach-order.component';
import {ViewOrderComponent} from '../../order/view-order/view-order.component';
import {Client} from '../../../model/client.model';
import {LocationService} from '../../../services/location.service';
import {ClientService} from '../../../services/client.service';
import {Location} from '../../../model/location.model';
import {TranslateService} from '@ngx-translate/core';
import {OrderClient} from '../../../model/orderClient.model';
import {User} from '../../../model/user.model';

@Component({
  standalone: false,
  selector: 'app-add-charge-order',
  templateUrl: './add-charge-order.component.html',
  styleUrls: ['./add-charge-order.component.css']
})
export class AddChargeOrderComponent implements OnInit {

  constants = Constants;
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  dateToTimestampWithNoSecondsNandMillis = CommonUtils.dateToTimestampWithNoSecondsNandMillis;
  public user: User;

  public form: UntypedFormGroup;
  public productForm: UntypedFormGroup;
  public confirmForm: UntypedFormGroup;
  public serverError: any;
  public errors = {
    code: {error: false, errorTag: ''},
    product: {error: false, errorTag: ''},
    order: {error: false, errorTag: ''},
    provider: {error: false, errorTag: ''},
    expiration: {error: false, errorTag: ''},
    terminal: {error: false, errorTag: ''},
    cae: {error: false, errorTag: ''},
    quantity: {error: false, errorTag: ''}
  };

  public products: Product[] = [];
  public quantities: number[] = [];
  public prices: number[] = [];
  public orders: Order[] = [];
  public caes: Cae[] = [];
  public terminals: Terminal[] = [];
  public providers: Provider[] = [];
  public clients: Client[] = [];
  public locations: Location[] = [];
  chargeOrder: any;
  selectedOrder: Order;

  loading = true;
  minDate = new Date();
  repetitions = 1;
  submitting = false;
  private destroyRef = inject(DestroyRef);
  isSequence = false;
  bCaeMatch = true;
  bTerminalMatch = true;
  bProductMatch: boolean[];
  bGlobalProductMatch = true;
  bQuantityMatch = true;
  bQuantityGreater = true;
  bDateMatch = true;


  constructor(
    private translate: TranslateService,
    private changeDetectorRefs: ChangeDetectorRef,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private chargeOrderService: ChargeOrderService,
    private orderService: OrderService,
    private productService: ProductService,
    private caeService: CaeService,
    private terminalService: TerminalService,
    private providerService: ProviderService,
    private clientService: ClientService,
    private locationService: LocationService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.user = this.authorizationService.getCurrentUser();
    this.form = this.formBuilder.group({
      code: ['', Validators.required],
      order: [{value: Constants.DEFAULT_UUID_VALUE, disabled: true}],
      provider: ['', Validators.required],
      expiration: ['', Validators.required],
      terminal: ['', Validators.required],
      cae: ['', Validators.required],
    });
    this.productForm = this.formBuilder.group({});
    this.confirmForm = this.formBuilder.group({
      notes: [''],
      modality: [''],
    });
    forkJoin(
      this.orderService.getAssignableOrders({userId: this.user.id}),
      this.productService.get(),
      this.caeService.get(),
      this.providerService.get(),
      this.clientService.getForUser({userId: this.user.id}),
      this.locationService.getForUser({userId: this.user.id})
    ).subscribe(data => {
      this.orders = data[0];
      this.products = data[1];
      this.caes = data[2];
      this.providers = data[3];
      this.clients = data[4];
      this.locations = data[5];
      this.quantities = Array(this.products.length).fill(0);
      this.bProductMatch = new Array(this.products.length).fill(true);
      this.loading = false;
    });
  }

  resetChargeOrderForm() {
    this.form.controls['code'].setValue('');
    this.form.controls['order'].setValue(Constants.DEFAULT_UUID_VALUE);
    this.form.controls['provider'].setValue('');
    this.form.controls['expiration'].setValue('');
    this.form.controls['terminal'].setValue('');
    this.form.controls['cae'].setValue('');
    this.initErrors();
  }

  resetProductForm() {
    this.startQuantitiesFromOrder();
    this.prices = Array(this.products.length).fill(0);
    this.initErrors();
  }

  resetForm() {
    if (this.submitting) return;
    this.repetitions = 1;
    this.isSequence = false;
    this.confirmForm.controls['notes'].setValue('');
    this.confirmForm.controls['modality'].setValue('');
  }

  private initErrors() {
    this.errors = {
      code: {error: false, errorTag: ''},
      product: {error: false, errorTag: ''},
      order: {error: false, errorTag: ''},
      provider: {error: false, errorTag: ''},
      expiration: {error: false, errorTag: ''},
      terminal: {error: false, errorTag: ''},
      cae: {error: false, errorTag: ''},
      quantity: {error: false, errorTag: ''},
    };
  }

  private createChargeOrder() {
    this.chargeOrder = {
      id: undefined,
      fid: undefined,
      code: this.form.controls['code'].value.trim(),
      products: undefined,
      order: this.selectedOrder,
      provider: {id: this.form.controls['provider'].value},
      expiration: this.dateToTimestampWithNoSecondsNandMillis(this.form.controls['expiration'].value),
      terminal: {id: this.form.controls['terminal'].value},
      cae: {id: this.form.controls['cae'].value},
      notes: undefined,
      modality: undefined,
      status: 0
    };
  }

  private createProducts(): {}[] {
    const products: {}[] = [];
    this.quantities.forEach((q, index) => {
      if (q > 0) {
        products.push(
          {
            product: {id: this.products[index].id},
            quantity: q,
            price: this.prices[index]
          }
        );
      }
    });
    return products;
  }

  public submitForm() {
    if (this.submitting || !this.chargeOrder) return;
    const count = this.repetitions;
    if (!Number.isInteger(count) || count < 1 || count > 20) {
      this.toastr.error(CommonUtils.getTranslation(this.translate, 'INVALID_REPETITIONS'));
      return;
    }
    this.initErrors();
    const order = {...this.chargeOrder,
      notes: this.confirmForm.controls['notes'].value,
      modality: this.confirmForm.controls['modality'].value};
    const sequence = this.isSequence;
    if (count > 1) {
      if (!sequence) order.code = undefined;
      order.order = undefined;
    }
    this.submitting = true;
    let created = 0;
    range(0, count).pipe(
      concatMap(index => defer(() => {
        if (index > 0 && sequence) order.code = this.increaseCode(order.code);
        return this.chargeOrderService.add({...order});
      }).pipe(take(1))),
      tap(() => created++),
      last(),
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.submitting = false)
    ).subscribe({
      next: result => this.returnToChargeOrders(result, count),
      error: () => this.toastr.error(CommonUtils.getTranslation(this.translate, 'ORDER_CREATION_FAILED', {created, count}))
    });
  }

  private increaseCode(code: string): string {
    let numPart = '';
    let strPart = '';
    for (let x = code.length - 1; x >= 0; x--) {
      if ('0123456789'.indexOf(code.charAt(x)) != -1) {
        numPart = code.charAt(x).concat(numPart);
      } else {
        strPart = code.substr(0, code.length - numPart.length);
        break;
      }
    }
    return strPart.concat((+numPart + 1).toString());
  }

  public submitChargeOrderForm(stepper: MatStepper) {
    this.initErrors();
    if (this.form.valid) {
      this.createChargeOrder();
      this.startQuantitiesFromOrder();
      stepper.next();
    } else {
      if (!this.form.controls['code'].valid) {
        this.errors.code = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['provider'].valid) {
        this.errors.provider = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['expiration'].valid) {
        this.errors.expiration = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['cae'].valid) {
        this.errors.cae = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['terminal'].valid) {
        this.errors.terminal = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  public submitProductForm(stepper: MatStepper) {
    this.initErrors();
    let valid = false;
    this.quantities.forEach(q => {
      if (q > 0) {
        valid = true;
        return;
      }
    });
    if (valid) {
      this.chargeOrder.products = this.createProducts();
      this.bCaeMatch = this.caeMatch();
      this.bTerminalMatch = this.terminalMatch();
      this.bProductMatch = this.productMatch();
      this.bGlobalProductMatch = this.globalProductMatch();
      this.quantityMatch();
      this.bDateMatch = this.dateMatch();
      this.changeDetectorRefs.detectChanges();
      stepper.next();
    } else {
      this.errors.quantity = {error: true, errorTag: 'FIELD_REQUIRED'};
    }
  }

  private returnToChargeOrders(chargeOrder: ChargeOrder, count: number) {
    if (count === 1) {
      this.toastr.success('Charge Order ' + chargeOrder.fid + ' has successfuly been created.');
    } else {
      this.toastr.success('Multiple charge orders successfuly been created.');
    }
    this.router.navigate(['/chargeOrders']);
  }

  cancel() {
    this.location.back();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  getTotalQuantity(): number {
    let sum = 0;
    this.quantities.forEach(q => sum += q);
    return sum;
  }

  getOrderTotalQuantity(clients: OrderClient[]): number {
    let sum = 0;
    if (!clients) {
      return 0;
    }
    clients.forEach(client => {
      client.products.forEach(p => sum += p.quantity);
    });
    return sum;
  }

  getTotalPrice(): number {
    let sum = 0;
    this.prices.forEach(p => sum += p);
    return sum;
  }

  quantityChange(i, event) {
    this.quantities[i] = +event.srcElement.value;
  }

  priceChange(i, event) {
    this.prices[i] = +event.srcElement.value;
  }

  getProviderNameOnChargeOrder(): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    const ob = this.providers.find(c => c.id === this.chargeOrder.provider.id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

  getTerminalNameOnChargeOrder(): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    const ob = this.terminals.find(c => c.id === this.chargeOrder.terminal.id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

  getCaeNameOnChargeOrder(): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    const ob = this.caes.find(c => c.id === this.chargeOrder.cae.id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

  attachOrder() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.data = {
      orders: this.orders,
      selectedOrder: this.form.controls['order'].value
    };

    const reference = this.dialog.open(AttachOrderComponent, dialogConfig);

    reference.afterClosed().subscribe(
      orderId => {
        if (orderId) {
          this.form.controls['order'].setValue(orderId);
          this.orderService.getById({id: orderId}).subscribe(
            order => {
              this.selectedOrder = order;
              if (this.selectedOrder.cae) {
                this.form.controls['cae'].setValue(this.selectedOrder.cae.id);
              } else {
                this.form.controls['cae'].setValue('');
              }
            },
            error => !error?.notified && this.toastr.error('Error getting associated order')
          );
        }
      }
    );
  }

  removeOrder() {
    this.form.controls['order'].setValue(Constants.DEFAULT_UUID_VALUE);
    this.selectedOrder = null;
  }

  showOrder(id: string) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.maxHeight = '65em';
    dialogConfig.data = {
      orderId: id,
    };

    this.dialog.open(ViewOrderComponent, dialogConfig);
  }

  loadTerminalsForProvider(event: any) {
    const provider: Provider = this.providers.find(p => p.id === event.value);
    if (!provider) {
      return;
    }
    this.terminals = provider.terminals;
  }

  getClientNameById(id: string): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    const ob = this.clients.find(c => c.id === id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

  getLocationNameById(id: string): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    const ob = this.locations.find(c => c.id === id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

  getProductNameById(id: string): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    const ob = this.products.find(c => c.id === id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

  caeMatch(): boolean {
    if (!this.chargeOrder) {
      return true;
    }
    if (!this.chargeOrder.order) {
      return true;
    }
    if (this.chargeOrder.order.id === this.constants.DEFAULT_UUID_VALUE) {
      return true;
    }
    if (!this.chargeOrder.order.cae) {
      return true;
    }
    return (this.chargeOrder.cae.id === this.chargeOrder.order.cae.id);
  }

  terminalMatch(): boolean {
    if (!this.chargeOrder) {
      return true;
    }
    if (!this.chargeOrder.order) {
      return true;
    }
    if (this.chargeOrder.order.id === this.constants.DEFAULT_UUID_VALUE) {
      return true;
    }
    if (!this.chargeOrder.order.terminal) {
      return true;
    }
    return (this.chargeOrder.terminal.id === this.chargeOrder.order.terminal.id);
  }

  productMatch(): boolean[] {
    const matchArray: boolean[] = new Array(this.products.length).fill(false);
    if (!this.chargeOrder) {
      return matchArray;
    }
    if (!this.chargeOrder.order) {
      return matchArray;
    }
    if (this.chargeOrder.order.id === this.constants.DEFAULT_UUID_VALUE) {
      return matchArray;
    }
    if (!this.chargeOrder.order.clients) {
      return matchArray;
    }

    matchArray.forEach((match, index) => {
      this.chargeOrder.products.forEach(cop => {
        this.chargeOrder.order.clients.forEach(client => {
          client.products.forEach(op => {
            if (cop.product.id === op.product.id && cop.product.id === this.products[index].id) {
              matchArray[index] = true;
            }
            if (matchArray[index]) {
              return;
            }
          });
          if (matchArray[index]) {
            return;
          }
        });
      });
    });

    return matchArray;
  }

  globalProductMatch(): boolean {
    if (!this.bProductMatch) {
      return true;
    }
    if (!this.chargeOrder.order) {
      return true;
    }
    if (this.chargeOrder.order.id === Constants.DEFAULT_UUID_VALUE) {
      return true;
    }
    let res = true;
    this.bProductMatch.forEach((match, index) => {
      this.chargeOrder.products.forEach(cop => {
        if (cop.product.id === this.products[index].id) {
          res = res && match;
        }
      });
    });
    return res;
  }

  quantityMatch() {
    if (!this.chargeOrder) {
      return true;
    }
    if (!this.chargeOrder.order) {
      return true;
    }
    if (this.chargeOrder.order.id === this.constants.DEFAULT_UUID_VALUE) {
      return true;
    }

    this.orderService.evaluateProductQuantities(this.chargeOrder.order.id, this.chargeOrder).subscribe(orderClients => {
      this.bQuantityMatch = this.getTotalQuantity() === this.getOrderTotalQuantity(orderClients);
      this.bQuantityGreater = this.getTotalQuantity() > this.getOrderTotalQuantity(orderClients);
      this.changeDetectorRefs.detectChanges();
    });
  }

  private dateMatch() {
    if (!this.chargeOrder) {
      return true;
    }
    if (!this.chargeOrder.order) {
      return true;
    }
    if (this.chargeOrder.order.id === this.constants.DEFAULT_UUID_VALUE) {
      return true;
    }

    return this.chargeOrder.expiration >= this.chargeOrder.order.date;
  }

  private startQuantitiesFromOrder() {
    if (!this.chargeOrder.order) {
      return;
    }
    this.products.forEach((product, index) => {
      this.chargeOrder.order.clients.forEach(c => {
        c.products.forEach(op => {
          if (op.product.id === product.id) {
            this.quantities[index] = this.quantities[index] + (op.quantity - op.matchedQuantity);
          }
        });
      });
    });
  }
}
