import {Component, OnInit} from '@angular/core';
import {forkJoin} from 'rxjs';
import {Observable} from 'rxjs';
import {User} from '../../../model/user.model';
import {PlanningService} from '../../../services/planning.service';
import {ToastrService} from 'ngx-toastr';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {AuthorizationService} from '../../../services/authorization.service';
import {map, startWith} from 'rxjs/operators';
import {MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import {CommonUtils} from '../../../common/common.utils';
import {ActivatedRoute, Router} from '@angular/router';
import {UserService} from '../../../services/user.service';
import {Planning} from '../../../model/planning.model';
import {TranslateService} from '@ngx-translate/core';
import {format, isBefore, isWithinRange} from 'date-fns-legacy';
import {OrderClient} from '../../../model/orderClient.model';
import {Location as BrowserLocation} from '@angular/common';
import {PlanningCommons} from '../planning.common';

@Component({
  standalone: false,
  selector: 'app-edit-planning',
  templateUrl: './edit-planning.component.html',
  styleUrls: ['./edit-planning.component.css']
})
export class EditPlanningComponent implements OnInit {

  loading = true;
  subloading = true;
  dateFormat = format;
  isPlanningParcialEditable = PlanningCommons.isPlanningParcialEditable;

  planning: Planning;
  users: User[] = [];
  filteredUsers: Observable<User[]>;
  startDate: Date;
  endDate: Date;
  dateFrom: Date;
  dateTo: Date;
  planningForUserAndDate: Planning[];

  serverError: any;
  public form: UntypedFormGroup;
  public errors = {
    user: {error: false, errorTag: ''},
    shour: {error: false, errorTag: ''},
    ehour: {error: false, errorTag: ''},
    hourError: {error: false, errorTag: ''},
    hourMismatch: {error: false, errorTag: ''}
  };

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private formBuilder: UntypedFormBuilder,
    private userService: UserService,
    private planningService: PlanningService,
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.route.params.subscribe(
      params => {
        forkJoin(
          this.planningService.getById({id: params['id']}),
          this.userService.getDrivers()
        ).subscribe(data => {
          this.planning = data[0];
          this.users = data[1];
          this.dateFrom = new Date(this.planning.order.dateFrom);
          this.dateTo = new Date(this.planning.order.dateTo);
          this.startDate = new Date(this.planning.tsStart);
          this.endDate = new Date(this.planning.tsEnd);
          this.buildForm();
          this.resetForm();
          this.startFilter();
          this.getPlanningListForDriverAndDate();
          this.loading = false;
        });
      });
  }

  private buildForm() {
    if (!PlanningCommons.isPlanningParcialEditable(this.planning)) {
      this.form = this.formBuilder.group({
        user: ['', Validators.required],
        shour: ['', Validators.required],
        ehour: ['', Validators.required]
      });
    } else {
      this.form = this.formBuilder.group({
        user: ['', Validators.required],
        shour: [{value: '', disabled: true}, Validators.required],
        ehour: [{value: '', disabled: true}, Validators.required]
      });
    }
  }

  resetForm() {
    this.form.controls['user'].setValue(this.planning.user.id);
    this.startDate = new Date(this.planning.tsStart);
    this.endDate = new Date(this.planning.tsEnd);
    this.form.controls['shour'].setValue(this.startDate);
    this.form.controls['ehour'].setValue(this.endDate);
    this.getPlanningListForDriverAndDate();
    this.initErrors();
  }

  private initErrors() {
    this.errors = {
      user: {error: false, errorTag: ''},
      shour: {error: false, errorTag: ''},
      ehour: {error: false, errorTag: ''},
      hourError: {error: false, errorTag: ''},
      hourMismatch: {error: false, errorTag: ''}
    };
  }

  private createPlanning(): any {
    return {
      id: this.planning.id,
      fid: this.planning.fid,
      user: {id: this.form.controls['user'].value},
      order: {id: this.planning.order.id},
      planningTasks: [], // not user in bacckend
      notes: '', // not user in bacckend
      status: 0, // not user in bacckend
      tsStart: new Date(this.form.controls['shour'].value).getTime(),
      tsEnd: new Date(this.form.controls['ehour'].value).getTime(),
      historified: false, // not user in bacckend
      priority: 0 // not user in bacckend
    };
  }

  private getPlanningListForDriverAndDate() {
    this.subloading = true;
    this.planningService.getPlanningListForDriverAndDate({
      driverId: this.form.controls['user'].value,
      date: this.planning.tsStart
    }).subscribe(res => {
      this.planningForUserAndDate = res;
      if (this.form.controls['user'].value != this.planning.user.id) {
        this.planningForUserAndDate.push(
          new Planning(
            this.planning.id,
            this.planning.fid,
            new User(
              this.form.controls['user'].value,
              undefined,
              undefined,
              undefined,
              undefined,
              undefined,
              undefined,
              undefined,
              undefined,
              undefined,
              true
            ),
            this.planning.order,
            this.planning.planningTasks,
            this.planning.notes,
            this.planning.status,
            this.planning.tsStart,
            this.planning.tsEnd,
            this.planning.historified,
            this.planning.priority,
            this.planning.created,
            this.planning.updated
          )
        );
      }

      this.subloading = false;
    });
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

  private evaluateTimeMatch() {
    const startDate: number = CommonUtils.formatDateFromOrDateTo(this.dateFrom, this.startDate);
    const endDate: number = CommonUtils.formatDateFromOrDateTo(this.dateTo, this.endDate);
    const startDateInRange: boolean = isWithinRange(startDate, this.dateFrom, this.dateTo);
    const endDateInRange: boolean = isWithinRange(endDate, this.dateFrom, this.dateTo);
    if (!(startDateInRange && endDateInRange)) {
      this.errors.hourMismatch = {
        error: true,
        errorTag: CommonUtils.getTranslation(this.translate, 'SCHEDULE_TIME_MISMATCH', {
          value1: format(this.dateFrom, 'HH:mm'),
          value2: format(this.dateTo, 'HH:mm'),
          value3: format(this.startDate, 'HH:mm'),
          value4: format(this.endDate, 'HH:mm')
        })
      };
    }
  }

  confirm() {
    const validDates: boolean = isBefore(this.form.controls['shour'].value, this.form.controls['ehour'].value);
    if (this.form.valid && validDates) {
      this.planningService.updateUserOrDates(this.createPlanning()).subscribe(
        planning => {
          this.planningService.updatePlanningsPriority(this.evalPlanningsPriorities(this.planningForUserAndDate)).subscribe(
            res => {
              this.returnToPlannings(planning);
            }
          );
        }, error => {
          if (error.code) {
            this.toastr.error(CommonUtils.getTranslation(this.translate, 'ERROR_' + error.code));
          } else {
            this.toastr.error('Planning has not been updated');
          }
        });

    } else {
      if (!this.form.controls['user'].valid) {
        this.errors.user = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['shour'].valid) {
        this.errors.shour = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!this.form.controls['ehour'].valid) {
        this.errors.ehour = {error: true, errorTag: 'FIELD_REQUIRED'};
      }
      if (!validDates) {
        this.errors.hourError = {error: true, errorTag: CommonUtils.getTranslation(this.translate, 'ENDHOUR_LESS_STARTHOUT')};
      }
    }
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

  hourChange() {
    this.evaluateTimeMatch();
  }

  displayFn(id?: string): string | undefined {
    const user: User = this.users.find(u => u.id === id);
    if (user) {
      return user.name + ' ' + user.surname;
    }
  }

  userChange(event: MatAutocompleteSelectedEvent) {
    this.getPlanningListForDriverAndDate();
  }

  evalTextColor(planning: Planning): string {
    if (this.planning.id === planning.id) {
      return '#F39C11';
    } else {
      return '#000000';
    }
  }

  private evalPlanningsPriorities(planningPriority: Planning[]): Planning[] {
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

}
