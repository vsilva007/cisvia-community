import {Constants} from './constants';
import {Status} from '../model/status.model';
import {Permission} from '../model/permission.model';
import {AbstractControl, ValidatorFn} from '@angular/forms';
import {TranslateService} from '@ngx-translate/core';
import {
  format,
  getDate,
  getMonth,
  getYear,
  setDate,
  setHours,
  setMinutes,
  setMonth,
  setSeconds,
  setYear,
  startOfDay,
  startOfMinute
} from 'date-fns-legacy';
import {TraceAction} from '../model/traceAction.model';
import {Location} from '../model/location.model';

export class CommonUtils {


  public static timestampToDate(ts: number): Date {
    return new Date(ts);
  }

  public static dateToTimestamp(date: Date): number {
    if (!date) {
      return 0;
    }
    return date.getTime();
  }

  public static dateToTimestampWithNoSecondsNandMillis(date: Date): number {
    date.setMilliseconds(0);
    date.setSeconds(0);
    return date.getTime();
  }

  public static formatDateFromOrDateTo(date: number | Date, dateFromOrDateTo: number | Date): number {
    let res: Date;
    res = startOfMinute(dateFromOrDateTo);
    res = setDate(res, getDate(date));
    res = setMonth(res, getMonth(date));
    res = setYear(res, getYear(date));
    return res.getTime();
  }

  public static getStartOfDate(day: string, month: string, year: string, hour?: string, minute?: string, second?: string): Date {
    let today = startOfDay(new Date());
    if (day) {
      today = setDate(today, +day);
    }

    if (month) {
      today = setMonth(today, +month - 1);
    }

    if (year) {
      today = setYear(today, +year);
    }

    if (hour) {
      today = setHours(today, +hour);
    } else {
      today = setHours(today, 0);
    }

    if (minute) {
      today = setMinutes(today, +minute);
    } else {
      today = setMinutes(today, 0);
    }

    if (second) {
      today = setSeconds(today, +second);
    } else {
      today = setSeconds(today, 0);
    }

    return today;
  }

  public static formatTimestampToDate(ts: number): string {
    return CommonUtils.formatDate(CommonUtils.timestampToDate(ts));
  }

  public static formatTimestampToDateTime(ts: number): string {
    return CommonUtils.formatDateTime(CommonUtils.timestampToDate(ts));
  }

  public static formatTimestampToDateTimeAndSplitPageBreak(ts: number): string {
    let dateStr: string = CommonUtils.formatDateTime(CommonUtils.timestampToDate(ts));
    dateStr = dateStr.replace(',', '\n');
    return dateStr;
  }

  public static formatDateTime_forExport(date: Date): string {
    return format(date, 'DDMMYYYYHHmmss');
  }

  public static formatDateTime(date: Date): string {
    return date.toLocaleDateString('en-GB', Constants.dateTimeFormat);
  }

  public static formatDate(date: Date): string {
    return date.toLocaleDateString('en-GB', Constants.dateFormat);
  }

  public static formatStrDate(date: string): string {
    return new Date(date).toLocaleDateString('en-GB', Constants.dateFormat);
  }

  public static formatStrDateTime_noSeconds(date: string): string {
    return new Date(date).toLocaleDateString('en-GB', Constants.dateTimeFormat_noSeconds);
  }

  public static mapStatus(id: number, list: Status[]): string {
    const status = list.find(s => s.id === id);
    if (status != undefined) {
      return status.name;
    } else {
      return 'Unknown';
    }
  }

  public static mapStatusBadgeColor(id: number, list: Status[]): string {
    let clazz = 'badge ';
    let theFinalStyle = '';


    const status: Status = list.find(s => s.id === id);
    if (!status) return clazz + 'status-unknown';
    switch (status.name) {
      case 'new':
        theFinalStyle = 'status-new';
        break;
      case 'sent':
        theFinalStyle = 'status-sent';
        break;
      case 'ready':
        theFinalStyle = 'status-ready';
        break;
      case 'assigned':
        theFinalStyle = 'status-assigned';
        break;
      case 'completed':
        theFinalStyle = 'status-completed';
        break;
      case 'incidence':
        theFinalStyle = 'status-incidence';
        break;
      case 'duplicated':
        theFinalStyle = 'bg-red';
        break;
      case 'error':
        theFinalStyle = 'status-error';
        break;
      case 'expired':
        theFinalStyle = 'status-expired';
        break;
      case 'construction':
        theFinalStyle = 'status-construction';
        break;
      case 'planified':
        theFinalStyle = 'status-planified';
        break;
      case 'planified (no C.O.)':
        theFinalStyle = 'bg-green';
        break;
      case 'planified (construction)':
        theFinalStyle = 'bg-green';
        break;
      case 'progress':
        theFinalStyle = 'status-progress';
        break;
      case 'done':
        theFinalStyle = 'status-done';
        break;
      case 'accepted':
        theFinalStyle = 'status-accepted';
        break;
      case 'generated':
        theFinalStyle = 'bg-yellow';
        break;
      case 'locked':
        theFinalStyle = 'status-locked';
        break;
      case 'cancelled':
        theFinalStyle = 'status-cancelled';
        break;
      case 'STATUS_VALID':
        theFinalStyle = 'bg-green';
        break;
      case 'STATUS_NODELIVERYNOTE':
        theFinalStyle = 'bg-yellow';
        break;
      case 'STATUS_BADTRUCK':
        theFinalStyle = 'bg-orange';
        break;
      case 'STATUS_ERROR':
        theFinalStyle = 'bg-red';
        break;
      case 'STATUS_REVIEW_VALID':
        theFinalStyle = 'bg-blue';
        break;
      case 'STATUS_REVIEW_OK':
        theFinalStyle = 'bg-green';
        break;
      case 'STATUS_REVIEW_KO':
        theFinalStyle = 'bg-red';
        break;
      default:
        theFinalStyle = 'bg-blue-sky';
        break;
    }

    clazz = clazz.concat(theFinalStyle);

    return clazz;
  }

  public static mapEventColor(id: number, list: Status[]): string {
    let color = '#50C1CF';
    const status: Status = list.find(s => s.id === id);
    switch (status.name) {
      case 'new':
        color = '#50C1CF';
        break;
      case 'sent':
        color = '#F39C12';
        break;
      case 'ready':
        color = '#F39C12';
        break;
      case 'assigned':
        color = '#F39C12';
        break;
      case 'completed':
        color = '#fff';
        break;
      case 'incidence':
        color = '#E74C3C';
        break;
      case 'duplicated':
        color = '#E74C3C';
        break;
      case 'error':
        color = '#E74C3C';
        break;
      case 'expired':
        color = '#E74C3C';
        break;
      case 'construction':
        color = '#9B59B6';
        break;
      case 'planified':
        color = '#1ABB9C';
        break;
      case 'planified (no C.O.)':
        color = '#1ABB9C';
        break;
      case 'planified (construction)':
        color = '#1ABB9C';
        break;
      case 'progress':
        color = '#3498DB';
        break;
      case 'done':
        color = '#1ABB9C';
        break;
      case 'accepted':
        color = '#cccc00';
        break;
      case 'generated':
        color = '#cccc00';
        break;
      case 'locked':
        color = '#E74C3C';
        break;
      case 'STATUS_VALID':
        color = '#1ABB9C';
        break;
      case 'STATUS_NODELIVERYNOTE':
        color = '#cccc00';
        break;
      case 'STATUS_BADTRUCK':
        color = '#F39C12';
        break;
      case 'STATUS_ERROR':
        color = '#E74C3C';
        break;
      case 'STATUS_REVIEW_VALID':
        color = '#3498DB';
        break;
      case 'STATUS_REVIEW_OK':
        color = '#1ABB9C';
        break;
      case 'STATUS_REVIEW_KO':
        color = '#E74C3C';
        break;
    }
    return color;
  }

  public static mapStatusBadgeString(translate: TranslateService, id: number, list: Status[]): string {
    const status: Status = list.find(s => s.id === id);
    let result = '';
    translate.get(status.name).subscribe(res => result = res);
    return result;
  }

  public static mapTraceAction(id: number, list: TraceAction[]): string {
    const traceAction = list.find(action => action.id === id);
    if (traceAction != undefined) {
      return traceAction.name;
    } else {
      return 'Unknown';
    }
  }

  public static mapTraceActionString(translate: TranslateService, id: number, list: TraceAction[]): string {
    const traceAction: TraceAction = list.find(action => action.id === id);
    let result = '';
    translate.get(traceAction.name).subscribe(res => result = res);
    return result;
  }

  public static hasPermission(permission: string, permissionList: Permission[]): boolean {
    return !!permissionList?.some(item => item.name === permission);
  }

  public static defaultOrderIdValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const forbidden = Constants.DEFAULT_UUID_VALUE === control.value;
      return forbidden ? {'defaultOrder': {value: control.value}} : null;
    };
  }

  public static getTranslation(translate: TranslateService, str: string, values?: any): string {
    let result = '';
    translate.get(str, values).subscribe(res => result = res);
    return result;
  }

  public static parseOwlDateTime(value: string): Date {
    const date: string = value.split(' ')[0];
    const time: string = value.split(' ')[1];
    const day: number = +date.split('/')[0];
    const month: number = +date.split('/')[1] - 1;
    const year: number = +date.split('/')[2];
    const hour: number = +time.split(':')[0];
    const minutes: number = +time.split(':')[1];
    return new Date(year, month, day, hour, minutes);
  }

  public static parseOwlDate(value: string): Date {
    const day: number = +value.split('/')[0];
    const month: number = +value.split('/')[1] - 1;
    const year: number = +value.split('/')[2];
    return new Date(year, month, day);
  }

  public static stringAsciiToNumber(str: string): number {
    return str.split('')
      .map(function (char) {
        return char.charCodeAt(0);
      })
      .reduce(function (current, previous) {
        return previous + current;
      });
  }

  public static removeFromListById(id: string, list: any[]) {
    const partialList: Location[] = list;
    partialList.splice(list.findIndex(ob => ob.id === id), 1);
    list.splice(list.findIndex(ob => ob.id === id), 1);
    return partialList;
  }

  public static getOrDefault(value: string, alt: string) {
    return value ? value : alt;
  }

  public static isEmpty(value: any[]): boolean {
    return !value || value.length === 0;
  }
}
