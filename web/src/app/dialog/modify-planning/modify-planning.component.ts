import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {ConfirmActionComponent} from '../confirm-action/confirm-action.component';
import {User} from '../../model/user.model';
import {Observable} from 'rxjs';
import {map, startWith} from 'rxjs/operators';
import {Planning} from '../../model/planning.model';
import {format, isBefore, isWithinRange} from 'date-fns-legacy';
import {CommonUtils} from '../../common/common.utils';
import {TranslateService} from '@ngx-translate/core';
import {AuthorizationService} from '../../services/authorization.service';
import {PlanningService} from '../../services/planning.service';
import {OrderClient} from '../../model/orderClient.model';
import {PlanningCommons} from '../../components/planning/planning.common';

@Component({
  standalone: false,
  selector: 'app-modify-planning',
  templateUrl: './modify-planning.component.html',
  styleUrls: ['./modify-planning.component.css']
})
export class ModifyPlanningComponent implements OnInit {

  loading: boolean = true;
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
    private authorizationService: AuthorizationService,
    private dialogRef: MatDialogRef<ConfirmActionComponent>,
    private formBuilder: UntypedFormBuilder,
    private planningService: PlanningService,
    @Inject(MAT_DIALOG_DATA) data
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    this.planning = data.planning;
    this.users = data.users;
    this.dateFrom = new Date(data.dateFrom);
    this.dateTo = new Date(data.dateTo);
  }

  ngOnInit() {
    this.startDate = new Date(this.planning.tsStart);
    this.endDate = new Date(this.planning.tsEnd);

    if (!PlanningCommons.isPlanningParcialEditable(this.planning)) {
      this.form = this.formBuilder.group({
        user: [this.planning.user.id, Validators.required],
        shour: [this.startDate, Validators.required],
        ehour: [this.endDate, Validators.required]
      });
    } else {
      this.form = this.formBuilder.group({
        user: [this.planning.user.id, Validators.required],
        shour: [{value: this.startDate, disabled: true}, Validators.required],
        ehour: [{value: this.endDate, disabled: true}, Validators.required]
      });
    }
    this.startFilter();

    this.getPlanningListForDriverAndDate();
  }

  private getPlanningListForDriverAndDate() {
    this.planningService.getPlanningListForDriverAndDate({
      driverId: this.form.controls['user'].value,
      date: this.planning.tsStart
    }).subscribe(res => {
      this.planningForUserAndDate = res;
      if (this.form.controls['user'].value != this.planning.user.id) {
        this.planningForUserAndDate.push(this.planning);
      }

      this.loading = false;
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
    let startDate: number = CommonUtils.formatDateFromOrDateTo(this.dateFrom, this.startDate);
    let endDate: number = CommonUtils.formatDateFromOrDateTo(this.dateTo, this.endDate);
    let startDateInRange: boolean = isWithinRange(startDate, this.dateFrom, this.dateTo);
    let endDateInRange: boolean = isWithinRange(endDate, this.dateFrom, this.dateTo);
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
    let validDates: boolean = isBefore(this.form.controls['shour'].value, this.form.controls['ehour'].value);
    if (this.form.valid && validDates) {
      this.dialogRef.close(
        {
          status: true,
          user: this.form.controls['user'].value,
          startHour: new Date(this.form.controls['shour'].value).getTime(),
          endHour: new Date(this.form.controls['ehour'].value).getTime(),
          planningPriorities: this.planningForUserAndDate
        }
      );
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

  discard() {
    this.dialogRef.close({status: false});
  }

  onKeypress(event) {
    if (event.key === 'Enter') {
      this.confirm();
    }
  }

  revalidateField(field: string) {
    this.errors[field] = {error: true, errorTag: ''};
  }

  hourChange() {
    this.evaluateTimeMatch();
  }

  displayFn(id?: string): string | undefined {
    let user: User = this.users.find(u => u.id === id);
    if (user) {
      return user.name + ' ' + user.surname;
    }
  }

  userChange(event: MatAutocompleteSelectedEvent) {
    this.loading = true;
    this.getPlanningListForDriverAndDate();
  }

  evalTextColor(planning: Planning): string {
    if (this.planning.id === planning.id) {
      return '#F39C11';
    } else {
      return '#000000';
    }
  }

  printClient(c: OrderClient): string {
    return '• ' + c.client.name + ' - ' + c.location.name;
  }
}
