import {Injectable, Injector} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {TranslateService} from '@ngx-translate/core';

@Injectable({providedIn: 'root'})
export class ApiNotificationService {
  private recent = new Map<string, number>();
  constructor(private injector: Injector) {}

  show(key: string, warning = false, code?: number, reference?: string) {
    const translate = this.injector.get(TranslateService);
    const translated = translate.instant(key || 'SERVER_ERROR');
    const fallback = code ? translate.instant('ERROR_' + code) : '';
    const message = translated !== key ? translated : fallback && fallback !== 'ERROR_' + code ? fallback : translate.instant('REQUEST_FAILED');
    const text = reference ? `${message} (${reference})` : message;
    const now = Date.now();
    if (now - (this.recent.get(text) || 0) < 4000) return;
    for (const [entry, at] of this.recent) if (now - at > 4000) this.recent.delete(entry);
    this.recent.set(text, now);
    const toastr = this.injector.get(ToastrService);
    if (warning) toastr.warning(text); else toastr.error(text);
  }
}
