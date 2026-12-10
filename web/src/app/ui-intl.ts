import {Injectable} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {MatPaginatorIntl} from '@angular/material/paginator';
import {OwlDateTimeIntl} from '@danielmoncada/angular-datetime-picker';
import {TranslateService} from '@ngx-translate/core';
import {merge} from 'rxjs';

@Injectable()
export class CisviaPaginatorIntl extends MatPaginatorIntl {
  constructor(translate: TranslateService) {
    super();
    merge(translate.get('PAGINATOR'), translate.onDefaultLangChange).pipe(takeUntilDestroyed()).subscribe(() => {
      const labels = translate.instant('PAGINATOR');
      if (typeof labels !== 'object') return;
      Object.assign(this, labels);
      this.getRangeLabel = (page, pageSize, length) => {
        const start = length && pageSize ? page * pageSize + 1 : 0;
        const end = Math.min((page + 1) * pageSize, length);
        return `${start}–${end} ${labels.of} ${length}`;
      };
      this.changes.next();
    });
  }
}

@Injectable()
export class CisviaDateTimeIntl extends OwlDateTimeIntl {
  constructor(translate: TranslateService) {
    super();
    merge(translate.get('DATE_PICKER'), translate.onDefaultLangChange).pipe(takeUntilDestroyed()).subscribe(() => {
      const labels = translate.instant('DATE_PICKER');
      if (typeof labels !== 'object') return;
      Object.assign(this, labels);
      this.changes.next();
    });
  }
}
