import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {ConfirmActionComponent} from '../confirm-action/confirm-action.component';
import {UntypedFormBuilder, UntypedFormGroup, Validators} from '@angular/forms';
import {format, isBefore, isWithinRange} from 'date-fns-legacy';
import {CommonUtils} from '../../common/common.utils';
import {TranslateService} from '@ngx-translate/core';
import {AuthorizationService} from '../../services/authorization.service';
import {Planning} from '../../model/planning.model';
import {Constants} from '../../common/constants';
import {OrderClient} from '../../model/orderClient.model';

@Component({
  standalone: false,
  selector: 'app-confirm-planning',
  templateUrl: './confirm-planning.component.html',
  styleUrls: ['./confirm-planning.component.css']
})
export class ConfirmPlanningComponent implements OnInit {

  dateFormat = format;

  text: string;
  startDate: Date;
  endDate: Date;
  selectedDate: Date;
  dateFrom: Date;
  dateTo: Date;
  evalTime: boolean;
  planningForUserAndDate: Planning[];

  public form: UntypedFormGroup;
  public errors = {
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
    @Inject(MAT_DIALOG_DATA) data
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    this.text = data.text;
    this.selectedDate = new Date(data.selectedDate);
    this.dateFrom = new Date(data.dateFrom);
    this.dateTo = new Date(data.dateTo);
    // this.dateTo = this.calculateEndHour(this.selectedDate);
    this.evalTime = data.evalTime;
    this.planningForUserAndDate = data.planningForUserAndDate;
  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      notes: [''],
      shour: [this.startDate, Validators.required],
      ehour: [this.endDate, Validators.required]
    });
    this.startDate = new Date(CommonUtils.formatDateFromOrDateTo(this.selectedDate, this.dateFrom));
    this.endDate = this.calculateEndHour(this.selectedDate);

    // add current fake element to ordering
    this.planningForUserAndDate.push(
      new Planning(
        Constants.DEFAULT_UUID_VALUE,
        CommonUtils.getTranslation(this.translate, 'CURRENT'),
        null,
        null,
        null,
        '',
        0,
        0,
        0,
        false,
        0,
        0,
        0
      )
    );

    if (this.evalTime) {
      this.startDate = this.selectedDate;
      this.evaluateTimeMatch();
    }
  }

  calculateEndHour(startDate: Date) {
    const endDate = new Date(startDate);
    endDate.setHours(startDate.getHours() + 3);
    return endDate;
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
      this.dialogRef.close(
        {
          status: true,
          notes: this.form.controls['notes'].value ? this.form.controls['notes'].value : '',
          startHour: this.form.controls['shour'].value,
          endHour: this.form.controls['ehour'].value,
          planningPriorities: this.planningForUserAndDate
        }
      );
    } else {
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
    this.dialogRef.close({status: false, notes: ''});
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

  evalTextColor(planning: Planning): string {
    if (planning.id === Constants.DEFAULT_UUID_VALUE) {
      return '#F39C11';
    } else {
      return '#000000';
    }
  }

  printClient(c: OrderClient): string {
    return '• ' + c.client.name + ' - ' + c.location.name;
  }
}
