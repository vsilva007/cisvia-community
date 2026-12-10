import {ChangeDetectorRef, Component, OnInit, ViewChild} from '@angular/core';
import {Location as BrowserLocation} from '@angular/common';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ChargeOrder} from '../../../model/chargeOrder.model';
import {Product} from '../../../model/product.model';
import {Order} from '../../../model/order.model';
import {Cae} from '../../../model/cae.model';
import {Terminal} from '../../../model/terminal.model';
import {Provider} from '../../../model/provider.model';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {AuthorizationService} from '../../../services/authorization.service';
import {ChargeOrderService} from '../../../services/charge-order.service';
import {OrderService} from '../../../services/order.service';
import {ProductService} from '../../../services/product.service';
import {CaeService} from '../../../services/cae.service';
import {TerminalService} from '../../../services/terminal.service';
import {ProviderService} from '../../../services/provider.service';
import {forkJoin} from 'rxjs';
import {CommonUtils} from '../../../common/common.utils';
import {Constants} from '../../../common/constants';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatStepper} from '@angular/material/stepper';
import {AttachOrderComponent} from '../../../dialog/attach-order/attach-order.component';
import {ViewOrderComponent} from '../../order/view-order/view-order.component';
import {LocationService} from '../../../services/location.service';
import {ClientService} from '../../../services/client.service';
import {Location} from '../../../model/location.model';
import {Client} from '../../../model/client.model';
import {TranslateService} from '@ngx-translate/core';
import {OrderClient} from '../../../model/orderClient.model';
import {User} from '../../../model/user.model';

@Component({
  standalone: false,
  selector: 'app-edit-charge-order',
  templateUrl: './edit-charge-order.component.html',
  styleUrls: ['./edit-charge-order.component.css']
})
export class EditChargeOrderComponent implements OnInit {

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
    quantity: {error: false, errorTag: ''},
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
  chargeOrderBck: ChargeOrder;
  chargeOrder: any;
  selectedOrder: Order;

  loading: boolean = true;
  minDate = new Date();
  @ViewChild('owlDate', { static: false }) owlDate;
  bCaeMatch: boolean = true;
  bTerminalMatch: boolean = true;
  bProductMatch: boolean[];
  bGlobalProductMatch: boolean = true;
  bQuantityMatch: boolean = true;
  bQuantityGreater: boolean = true;
  bDateMatch: boolean = true;
  disableByExpiration: boolean = false;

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
    this.route.params.subscribe(
      params => {
        forkJoin(
          this.chargeOrderService.getById({id: params['id']}),
          this.orderService.getAssignableOrders({userId: this.user.id}),
          this.productService.get(),
          this.caeService.get(),
          this.providerService.get(),
          this.clientService.getForUser({userId: this.user.id}),
          this.locationService.getForUser({userId: this.user.id})
        ).subscribe(data => {
          this.chargeOrderBck = data[0];
          this.orders = data[1];
          this.products = data[2];
          this.caes = data[3];
          this.providers = data[4];
          this.clients = data[5];
          this.locations = data[6];
          this.quantities = Array(this.products.length).fill(0);
          this.bProductMatch = new Array(this.products.length).fill(true);
          this.selectedOrder = this.chargeOrderBck.order;

          // define forms
          this.disableByExpiration = this.chargeOrderBck.status === ChargeOrder.STATUS_EXPIRED;
          this.form = this.formBuilder.group({
            id: [{value: '', disabled: this.disableByExpiration}, Validators.required],
            code: [{value: '', disabled: this.disableByExpiration}, Validators.required],
            order: [{value: '', disabled: true}],
            provider: [{value: '', disabled: this.disableByExpiration}, Validators.required],
            expiration: ['', Validators.required],
            terminal: [{value: '', disabled: this.disableByExpiration}, Validators.required],
            cae: [{value: '', disabled: this.disableByExpiration}, Validators.required],
          });
          this.productForm = this.formBuilder.group({});
          this.confirmForm = this.formBuilder.group({
            notes: [''],
            modality: [''],
          });
          this.loadTerminalsForProvider({value: this.chargeOrderBck.provider.id});
          this.resetChargeOrderForm();
          this.resetProductForm();
          this.resetForm();
          setTimeout(() => this.resetDate());

          this.loading = false;
        });
      }
    );
  }

  resetChargeOrderForm() {
    this.form.controls['id'].setValue(this.chargeOrderBck.id);
    this.form.controls['code'].setValue(this.chargeOrderBck.code);
    this.form.controls['order'].setValue(this.chargeOrderBck.order ? this.chargeOrderBck.order.id : '');
    this.selectedOrder = this.chargeOrderBck.order;
    this.form.controls['provider'].setValue(this.chargeOrderBck.provider.id);
    // this.form.controls['terminal'].setValue(this.chargeOrderBck.terminal.id);
    this.loadTerminalsForProvider({value: this.chargeOrderBck.provider.id});
    this.form.controls['cae'].setValue(this.chargeOrderBck.cae.id);
    this.initErrors();
  }

  public resetDate() {
    this.form.controls['expiration'].setValue(this.chargeOrderBck.expiration);
    this.owlDate.nativeElement.value = this.formatTimestampToDateTime(this.chargeOrderBck.expiration);
    this.form.controls['expiration'].setErrors(null);
  }

  resetProductForm() {
    this.chargeOrderBck.products.forEach(p => {
      this.products.forEach((p2, index) => {
        if (p.product.id === p2.id) {
          this.quantities[index] = p.quantity;
          this.prices[index] = p.price;
        }
      });
    });
    this.initErrors();
  }

  resetForm() {
    this.confirmForm.controls['notes'].setValue(this.chargeOrderBck.notes);
    this.confirmForm.controls['modality'].setValue(this.chargeOrderBck.modality);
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
      id: this.form.controls['id'].value,
      fid: this.chargeOrderBck.fid,
      code: this.form.controls['code'].value.trim(),
      products: undefined,
      order: this.selectedOrder,
      provider: {id: this.form.controls['provider'].value},
      expiration: (this.form.controls['expiration'].value instanceof Date ? this.dateToTimestampWithNoSecondsNandMillis(this.form.controls['expiration'].value) : this.form.controls['expiration'].value),
      terminal: {id: this.form.controls['terminal'].value},
      cae: {id: this.form.controls['cae'].value},
      notes: this.chargeOrderBck.notes,
      modality: this.chargeOrderBck.modality,
      status: this.chargeOrderBck.status
    };
  }

  private createProducts(): {}[] {
    let products: {}[] = [];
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
    this.initErrors();
    this.chargeOrder.notes = this.confirmForm.controls['notes'].value;
    this.chargeOrder.modality = this.confirmForm.controls['modality'].value;

    this.chargeOrderService.update(this.chargeOrder).subscribe(
      chargeOrder => this.returnToChargeOrders(chargeOrder),
      error => !error?.notified && this.toastr.error('Charge Order has not been updated')
    );
  }

  public submitChargeOrderForm(stepper: MatStepper) {
    this.initErrors();
    if (this.form.valid && (this.disableByExpiration || this.form.controls['terminal'].valid)) {
      this.createChargeOrder();
      // TODO: decide whether to update quantities with order or not
      //this.startQuantitiesFronOrder();
      if (this.disableByExpiration) {
        stepper.next();
      }

      stepper.next();
    } else {
      if (!this.form.controls['code'].valid && !this.disableByExpiration) {
        this.errors.code = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['provider'].valid && !this.disableByExpiration) {
        this.errors.provider = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['cae'].valid && !this.disableByExpiration) {
        this.errors.cae = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['terminal'].valid && !this.disableByExpiration) {
        this.errors.terminal = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['expiration'].valid) {
        this.errors.expiration = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  public submitProductForm(stepper: MatStepper) {
    this.initErrors();
    let valid: boolean = false;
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

  private returnToChargeOrders(chargeOrder: ChargeOrder) {
    this.toastr.success('Charge Order ' + chargeOrder.fid + ' has successfuly been updated.');
    this.router.navigate(['/chargeOrders']);
  }

  cancel() {
    this.location.back();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  getTotalQuantity(): number {
    let sum: number = 0;
    this.quantities.forEach(q => sum += q);
    return sum;
  }

  getOrderTotalQuantity(clients: OrderClient[]): number {
    let sum: number = 0;
    if (!clients) {
      return 0;
    }
    clients.forEach(client => {
      client.products.forEach(p => sum += p.quantity);
    });
    return sum;
  }

  getTotalPrice(): number {
    let sum: number = 0;
    this.prices.forEach(p => sum += p);
    return sum;
  }

  quantityChange(i, event) {
    let value: number = +event.srcElement.value;
    this.quantities[i] = value;
    if (!value) {
      this.prices[i] = 0;
    }
  }

  priceChange(i, event) {
    this.prices[i] = +event.srcElement.value;
  }

  getProviderNameOnChargeOrder(): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    let ob = this.providers.find(c => c.id === this.chargeOrder.provider.id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

  getTerminalNameOnChargeOrder(): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    let ob = this.terminals.find(c => c.id === this.chargeOrder.terminal.id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

  getCaeNameOnChargeOrder(): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    let ob = this.caes.find(c => c.id === this.chargeOrder.cae.id);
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
            },
            error => !error?.notified && this.toastr.error('Error getting associated order')
          );
        }
      }
    );
  }

  removeOrder() {
    this.form.controls['order'].setValue(Constants.DEFAULT_UUID_VALUE);
    this.selectedOrder = {id: this.form.controls['order'].value};
  }

  showOrder(id: string) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.data = {
      orderId: id,
    };

    this.dialog.open(ViewOrderComponent, dialogConfig);
  }

  loadTerminalsForProvider(event: any) {
    let provider: Provider = this.providers.find(provider => provider.id === event.value);
    if (!provider) {
      return;
    }
    this.terminals = provider.terminals;
    if (!this.form) {
      return;
    }
    if (this.disableByExpiration || this.terminals.length === 0) {
      this.form.controls['terminal'].disable();
      this.form.controls['terminal'].setValue(this.chargeOrderBck.terminal.id);
    } else {
      this.form.controls['terminal'].enable();
      let terminal: Terminal = this.terminals.find(t => t.id === this.chargeOrderBck.terminal.id);
      if (terminal) {
        this.form.controls['terminal'].setValue(this.chargeOrderBck.terminal.id);
        this.revalidateField('terminal');
      } else {
        this.form.controls['terminal'].setValue('');
      }
    }
    this.form.markAsDirty();
  }

  getClientNameById(id: string): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    let ob = this.clients.find(c => c.id === id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

  getLocationNameById(id: string): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    let ob = this.locations.find(c => c.id === id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

  getProductNameById(id: string): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    let ob = this.products.find(c => c.id === id);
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
    let matchArray: boolean[] = new Array(this.products.length).fill(false);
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
    let res: boolean = true;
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
}
