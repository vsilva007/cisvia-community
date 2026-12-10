import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {concatMap, defer, finalize, forkJoin, last, range, take, tap} from 'rxjs';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {Location as BrowserLocation} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {Order} from '../../../model/order.model';
import {OrderService} from '../../../services/order.service';
import {CaeService} from '../../../services/cae.service';
import {TerminalService} from '../../../services/terminal.service';
import {Terminal} from '../../../model/terminal.model';
import {Cae} from '../../../model/cae.model';
import {Constants} from '../../../common/constants';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {MatStepper} from '@angular/material/stepper';
import {CommonUtils} from '../../../common/common.utils';
import {Location} from '../../../model/location.model';
import {AddOrderClientComponent} from '../add-order-client/add-order-client.component';
import {ProductService} from '../../../services/product.service';
import {ClientService} from '../../../services/client.service';
import {Client} from '../../../model/client.model';
import {Product} from '../../../model/product.model';
import {LocationService} from '../../../services/location.service';
import {TranslateService} from '@ngx-translate/core';
import {endOfDay, format, isBefore, startOfDay} from 'date-fns-legacy';
import {EditOrderClientComponent} from '../edit-order-client/edit-order-client.component';
import {User} from '../../../model/user.model';

@Component({
  standalone: false,
  selector: 'app-add-order',
  templateUrl: './add-order.component.html',
  styleUrls: ['./add-order.component.css']
})
export class AddOrderComponent implements OnInit {

  dateFormat = format;
  constants = Constants;
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  dateToTimestamp = CommonUtils.dateToTimestamp;
  public user: User;

  public form: UntypedFormGroup;
  public originForm: UntypedFormGroup;
  public serverError: any;
  public errors = {
    clients: {error: false, errorTag: ''},
    date: {error: false, errorTag: ''},
    dateFrom: {error: false, errorTag: ''},
    dateTo: {error: false, errorTag: ''},
    dateAll: {error: false, errorTag: ''}
  };

  public caes: Cae[] = [];
  public terminals: Terminal[] = [];
  public products: Product[] = [];
  public clients: Client[] = [];
  public locations: Location[] = [];
  order: any;
  orderClients: any[] = [];

  loading = true;
  minDate: Date;
  maxDate: Date;
  repetitions = 1;
  submitting = false;
  private destroyRef = inject(DestroyRef);

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private orderService: OrderService,
    private caeService: CaeService,
    private terminalService: TerminalService,
    private productService: ProductService,
    private clientService: ClientService,
    private locationService: LocationService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    const today: Date = new Date();
    this.minDate = startOfDay(today);
    this.maxDate = endOfDay(today);
  }

  ngOnInit() {
    this.user = this.authorizationService.getCurrentUser();
    this.form = this.formBuilder.group({
      notes: ['']
    });
    this.originForm = this.formBuilder.group({
      date: ['', Validators.required],
      dateFrom: ['', Validators.required],
      dateTo: ['', Validators.required],
      terminal: [''],
      cae: [''],
    });
    forkJoin(
      this.caeService.get(),
      this.terminalService.get(),
      this.productService.get(),
      this.clientService.getForUser({userId: this.user.id}),
      this.locationService.getForUser({userId: this.user.id}),
    ).subscribe(data => {
      this.caes = data[0],
        this.terminals = data[1],
        this.products = data[2];
      this.clients = data[3];
      this.locations = data[4];
      this.loading = false;
    });
  }

  resetForm() {
    if (this.submitting) return;
    this.repetitions = 1;
    this.form.controls['notes'].setValue('');
    this.initErrors();
  }

  resetClientForm() {
    this.orderClients = [];
    this.initErrors();
  }

  resetOriginForm() {
    this.originForm.controls['date'].setValue('');
    this.originForm.controls['dateFrom'].setValue('');
    this.originForm.controls['dateTo'].setValue('');
    this.originForm.controls['terminal'].setValue('');
    this.originForm.controls['cae'].setValue('');
    this.initErrors();
  }

  private initErrors() {
    this.errors = {
      clients: {error: false, errorTag: ''},
      date: {error: false, errorTag: ''},
      dateFrom: {error: false, errorTag: ''},
      dateTo: {error: false, errorTag: ''},
      dateAll: {error: false, errorTag: ''}
    };
  }

  private createOrder() {
    let date = this.originForm.controls['date'].value;
    if (!date) {
      date = new Date();
    }

    this.order = {
      id: undefined,
      date: this.dateToTimestamp(this.originForm.controls['date'].value),
      dateFrom: CommonUtils.formatDateFromOrDateTo(date, this.originForm.controls['dateFrom'].value),
      dateTo: CommonUtils.formatDateFromOrDateTo(date, this.originForm.controls['dateTo'].value),
      terminal: {id: this.originForm.controls['terminal'].value ? this.originForm.controls['terminal'].value : null},
      cae: {id: this.originForm.controls['cae'].value ? this.originForm.controls['cae'].value : null},
      clients: this.orderClients,
      status: 0,
      notes: ''
    };
  }

  private createClients(): {}[] {
    const clients: {}[] = [];

    return clients;
  }

  public submitForm() {
    if (this.submitting || !this.order) return;
    const count = this.repetitions;
    if (!Number.isInteger(count) || count < 1 || count > 20) {
      this.toastr.error(CommonUtils.getTranslation(this.translate, 'INVALID_REPETITIONS'));
      return;
    }
    this.initErrors();
    const order = {...this.order, notes: this.form.controls['notes'].value};
    this.submitting = true;
    let created = 0;
    range(0, count).pipe(
      concatMap(() => defer(() => this.orderService.add({...order})).pipe(take(1))),
      tap(() => created++),
      last(),
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.submitting = false)
    ).subscribe({
      next: result => this.returnToOrders(result, count),
      error: () => this.toastr.error(CommonUtils.getTranslation(this.translate, 'ORDER_CREATION_FAILED', {created, count}))
    });
  }

  public submitClientForm(stepper: MatStepper) {
    this.initErrors();
    if (this.orderClients.length > 0) {
      stepper.next();
    } else {
      this.errors.clients = {error: true, errorTag: 'FIELD_REQUIRED'};
    }
  }

  public submitOriginForm(stepper: MatStepper) {
    this.initErrors();
    this.createOrder();
    const validDate: boolean = isBefore(this.order.dateFrom, this.order.dateTo);
    if (this.originForm.valid && validDate) {
      stepper.next();
    } else {
      if (!this.originForm.controls['date'].valid) {
        this.errors.date = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.originForm.controls['dateFrom'].valid) {
        this.errors.dateFrom = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.originForm.controls['dateTo'].valid) {
        this.errors.dateTo = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!validDate) {
        this.errors.dateAll = {error: true, errorTag: CommonUtils.getTranslation(this.translate, 'ENDHOUR_LESS_STARTHOUT')};
      }
    }
  }

  private returnToOrders(order: Order, count: number) {
    if (count === 1) {
      this.toastr.success('Order ' + order.fid + ' has successfuly been created.');
    } else {
      this.toastr.success('Multiple orders successfuly been created.');
    }
    this.router.navigate(['/orders']);
  }

  cancel() {
    this.location.back();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  getTerminalNameOnOrder(): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    const ob = this.terminals.find(t => t.id === this.order.terminal.id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

  getCaeNameOnOrder(): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    const ob = this.caes.find(c => c.id === this.order.cae.id);
    if (ob) {
      name = ob.name;
    }
    return name;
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

  formatLabel(value: number | null) {
    if (!value) {
      return 0;
    }
    return value;
  }

  addOrderClient() {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '960px';
    dialogConfig.maxWidth = 'calc(100vw - 32px)';
    dialogConfig.maxHeight = 'calc(100dvh - 32px)';
    dialogConfig.autoFocus = false;
    dialogConfig.data = {
      products: this.products,
      clients: this.clients,
      locations: this.locations
    };

    const reference = this.dialog.open(AddOrderClientComponent, dialogConfig);

    reference.afterClosed().subscribe(
      orderClient => {
        if (orderClient) {
          this.orderClients.push(orderClient);
        }
      }
    );
  }

  removeOrderClient(index: number) {
    this.orderClients.splice(index, 1);
  }

  editOrderClient(index: number) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '960px';
    dialogConfig.maxWidth = 'calc(100vw - 32px)';
    dialogConfig.maxHeight = 'calc(100dvh - 32px)';
    dialogConfig.autoFocus = false;
    dialogConfig.data = {
      products: this.products,
      clients: this.clients,
      current: this.orderClients[index],
      locations: this.locations
    };

    const reference = this.dialog.open(EditOrderClientComponent, dialogConfig);

    reference.afterClosed().subscribe(
      orderClient => {
        if (orderClient) {
          this.orderClients[index] = orderClient;
        }
      }
    );
  }
}
