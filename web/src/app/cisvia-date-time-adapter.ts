import {Injectable, inject} from '@angular/core';
import {Platform} from '@angular/cdk/platform';
import {NativeDateTimeAdapter, OWL_DATE_TIME_LOCALE} from '@danielmoncada/angular-datetime-picker';

@Injectable()
export class CisviaDateTimeAdapter extends NativeDateTimeAdapter {
  constructor() {
    super(inject(OWL_DATE_TIME_LOCALE), inject(Platform));
  }

  override parse(value: any, parseFormat: any): Date | null {
    if (typeof value === 'string') {
      // The timer prepends its localized date to typed times. Date.parse does not
      // understand Spanish day/month/year strings consistently across browsers.
      const parts = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
      if (parts) {
        const [, day, month, year, hours = '0', minutes = '0', seconds = '0'] = parts;
        const date = new Date(+year, +month - 1, +day, +hours, +minutes, +seconds);
        return date.getFullYear() === +year && date.getMonth() === +month - 1 && date.getDate() === +day
          && date.getHours() === +hours && date.getMinutes() === +minutes && date.getSeconds() === +seconds
          ? date : null;
      }
    }
    return super.parse(value, parseFormat);
  }
}
