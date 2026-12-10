import {Directive, inject} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {OwlDateTimeComponent} from '@danielmoncada/angular-datetime-picker';
import {DialogChromeService} from '../services/dialog-chrome.service';

@Directive({selector: 'owl-date-time', standalone: false})
export class DatePickerCloseDirective {
  constructor() {
    const picker = inject(OwlDateTimeComponent);
    const chrome = inject(DialogChromeService);
    picker.afterPickerOpen.pipe(takeUntilDestroyed()).subscribe(() => chrome.addClose({
      id: picker.id,
      close: () => picker.close(),
      afterClosed: () => picker.afterPickerClosed
    }, '.owl-dt-container-inner'));
  }
}
