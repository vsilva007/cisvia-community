import {Component, OnInit} from '@angular/core';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {Location as BrowserLocation} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {Planning} from '../../../model/planning.model';
import {PlanningService} from '../../../services/planning.service';
import {AttachOrderComponent} from '../../../dialog/attach-order/attach-order.component';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {Constants} from '../../../common/constants';
import {Order} from '../../../model/order.model';
import {OrderService} from '../../../services/order.service';
import {UserService} from '../../../services/user.service';
import {forkJoin} from 'rxjs';
import {Observable} from 'rxjs';
import {User} from '../../../model/user.model';
import {ViewOrderComponent} from '../../order/view-order/view-order.component';
import {map, startWith} from 'rxjs/operators';
import {CommonUtils} from '../../../common/common.utils';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-add-planning',
  templateUrl: './add-planning.component.html',
  styleUrls: ['./add-planning.component.css']
})
export class AddPlanningComponent implements OnInit {

  constants = Constants;
  public user: User;

  public form: UntypedFormGroup;
  public serverError: any;
  public errors = {
    user: {error: false, errorTag: ''},
    order: {error: false, errorTag: ''}
  };

  public orders: Order[] = [];
  public users: User[] = [];
  filteredUsers: Observable<User[]>;
  planning: any;

  loading = true;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private planningService: PlanningService,
    private orderService: OrderService,
    private userService: UserService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  filterUser(value: string): User[] {
    const filterValue = value.toLowerCase();
    return this.users.filter(option => option.name.toLowerCase().includes(filterValue));
  }

  startFilter() {
    this.filteredUsers = this.form.controls['user'].valueChanges.pipe(
      startWith(''),
      map(value => this.filterUser(value))
    );
  }

  ngOnInit() {
    this.user = this.authorizationService.getCurrentUser();
    this.form = this.formBuilder.group({
      user: ['', Validators.required],
      order: [Constants.DEFAULT_UUID_VALUE, [Validators.required, CommonUtils.defaultOrderIdValidator()]],
      notes: [''],
    });
    forkJoin(
      this.orderService.getSchedulableOrders({userId: this.user.id}),
      this.userService.getDrivers()
    ).subscribe(data => {
      this.orders = data[0];
      this.users = data[1];
      this.startFilter();
      this.loading = false;
    });
  }

  resetForm() {
    this.form.controls['user'].setValue('');
    this.form.controls['order'].setValue('');
    this.form.controls['notes'].setValue('');
    this.initErrors();
  }

  public submitForm() {
    this.initErrors();
    if (this.form.valid) {
      this.createPlanning();
      this.planningService.add(this.planning).subscribe(
        planning => this.returnToPlannings(planning),
        error => {
          if (!error?.notified) this.toastr.error('Planning has not been created');
        }
      );
    } else {
      if (!this.form.controls['user'].valid) {
        this.errors.user = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['order'].valid) {
        this.errors.order = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
    }
  }

  private initErrors() {
    this.errors = {
      user: {error: false, errorTag: ''},
      order: {error: false, errorTag: ''}
    };
  }

  private createPlanning() {
    this.planning = {
      id: undefined,
      user: {id: this.form.controls['user'].value},
      order: {id: this.form.controls['order'].value},
      notes: this.form.controls['notes'].value,
      status: 0
    };
  }

  private returnToPlannings(planning: Planning) {
    this.toastr.success('Planning ' + planning.fid + ' has successfuly been created.');
    this.router.navigate(['/plannings']);
  }

  cancel() {
    this.location.back();
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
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
        }
      }
    );
  }

  removeOrder() {
    this.form.controls['order'].setValue(Constants.DEFAULT_UUID_VALUE);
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

  getSelectedUserName(): string {
    const user: User = this.users.find(u => u.id === this.form.controls['user'].value);
    if (user) {
      return user.name + ' ' + user.surname;
    }
  }
}
