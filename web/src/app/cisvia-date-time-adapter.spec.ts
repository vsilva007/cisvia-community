import {TestBed} from '@angular/core/testing';
import {OWL_DATE_TIME_LOCALE} from '@danielmoncada/angular-datetime-picker';
import {CisviaDateTimeAdapter} from './cisvia-date-time-adapter';

describe('CisviaDateTimeAdapter', () => {
  let adapter: CisviaDateTimeAdapter;
  beforeEach(() => {
    TestBed.configureTestingModule({providers: [CisviaDateTimeAdapter, {provide: OWL_DATE_TIME_LOCALE, useValue: 'es-es'}]});
    adapter = TestBed.inject(CisviaDateTimeAdapter);
  });

  it('parses a Spanish date and the localized date prepended by the time picker', () => {
    expect(adapter.parse('31/12/2099', null)).toEqual(new Date(2099, 11, 31));
    expect(adapter.parse('14/9/2026 09:30:15', null)).toEqual(new Date(2026, 8, 14, 9, 30, 15));
    expect(adapter.parse('05/06/2026', null)).toEqual(new Date(2026, 5, 5));
  });

  it('rejects impossible dates and times instead of rolling them into another day', () => {
    for (const value of ['31/02/2026', '29/02/2025', '01/13/2026', '14/9/2026 25:00', '14/9/2026 09:61']) {
      expect(adapter.parse(value, null)).toBeNull();
    }
    expect(adapter.parse('29/02/2024', null)).toEqual(new Date(2024, 1, 29));
  });

  it('preserves native Date and ISO input support', () => {
    const date = new Date(2026, 8, 14);
    expect(adapter.parse(date, null)).toEqual(date);
    expect(adapter.parse('2026-09-14T09:30:00Z', null)).toEqual(new Date('2026-09-14T09:30:00Z'));
  });
});
