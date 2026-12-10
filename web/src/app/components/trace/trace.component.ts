import {Component, DestroyRef, OnInit, inject} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Subject, of} from 'rxjs';
import {catchError, switchMap} from 'rxjs/operators';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {TranslateService} from '@ngx-translate/core';
import {ActivatedRoute, Router} from '@angular/router';
import {environment} from '../../../environments/environment';

@Component({standalone: false, selector: 'app-trace', templateUrl: './trace.component.html', styleUrls: ['./trace.component.css']})
export class TraceComponent implements OnInit {
  actionIcon(action: string): string {
    return ({CREATE: 'fas fa-plus-circle', UPDATE: 'fas fa-pen', DELETE: 'fas fa-trash', ASSIGN: 'fas fa-exchange-alt', STATUS: 'fas fa-check-circle', LOGIN: 'fas fa-sign-in-alt', LOGOUT: 'fas fa-sign-out-alt'} as Record<string, string>)[action] || 'fas fa-history';
  }
  start = this.today();
  end = this.start;
  search = '';
  limit = 25;
  items: any[] = [];
  loading = false;
  failed = false;
  hasMore = false;
  page = 0;
  returnUrl = '/trace';
  private cursors: Record<number, any> = {0: {}};
  private requests = new Subject<any>();
  private destroyRef = inject(DestroyRef);

  constructor(private http: HttpClient, private route: ActivatedRoute, private router: Router, private translate: TranslateService) {}

  ngOnInit() {
    const params = this.route.snapshot.queryParams;
    if (/^\d{4}-\d{2}-\d{2}$/.test(params.start || '')) this.start = params.start;
    if (/^\d{4}-\d{2}-\d{2}$/.test(params.end || '')) this.end = params.end;
    this.search = params.search || '';
    if ([10, 25, 50, 100].includes(+params.limit)) this.limit = +params.limit;
    this.page = Math.max(0, +params.page || 0);
    if (params.beforeId && params.beforeTime) this.cursors[this.page] = {beforeId: params.beforeId, beforeTime: +params.beforeTime};
    else this.page = 0;
    try {
      const saved = JSON.parse(sessionStorage.getItem('cisvia.activity.navigation') || 'null');
      if (saved?.url === this.router.url) this.cursors = saved.cursors;
    } catch { this.page = 0; }

    this.requests.pipe(switchMap(body => this.http.post<any>(environment.basePath + 'activity/page', body, {withCredentials: true})
      .pipe(catchError(() => of(null)))), takeUntilDestroyed(this.destroyRef)).subscribe(result => {
        this.loading = false; this.failed = !result;
        this.items = (result?.items || []).map(item => ({...item, entityDetails: (item.entityDetails || []).filter(entity => entity.id).map(entity => ({...entity,
          route: /^\/[A-Za-z]+\/[0-9a-f-]{36}\/view$/.test(entity.route || '') ? entity.route : ''}))})); this.hasMore = !!result?.hasMore;
      });
    this.load(false);
  }

  entityLabel(type: string): string {
    const key = 'ENTITY_' + type;
    const text = this.translate.instant(key);
    return text === key ? type : text;
  }

  private today(): string {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  load(reset = true) {
    if (!this.start || !this.end || this.start > this.end) { this.failed = true; return; }
    if (reset) { this.page = 0; this.cursors = {0: {}}; }
    const end = new Date(this.end + 'T00:00:00'); end.setDate(end.getDate() + 1);
    const query = {start: this.start, end: this.end, search: this.search.trim(), limit: this.limit, page: this.page, ...this.cursors[this.page]};
    this.returnUrl = this.router.serializeUrl(this.router.createUrlTree(['/trace'], {queryParams: query}));
    this.router.navigateByUrl(this.returnUrl, {replaceUrl: true});
    try { sessionStorage.setItem('cisvia.activity.navigation', JSON.stringify({url: this.returnUrl, cursors: this.cursors})); } catch { /* Filters remain available in the URL when storage is unavailable. */ }
    this.loading = true; this.failed = false;
    this.requests.next({start: +new Date(this.start + 'T00:00:00'), end: +end, limit: +this.limit, search: this.search.trim(), ...this.cursors[this.page]});
  }

  next() {
    if (!this.hasMore || this.loading) return;
    const last = this.items[this.items.length - 1];
    this.cursors[++this.page] = {beforeId: last.id, beforeTime: last.occurred_at};
    this.load(false);
  }

  previous() { if (this.page > 0 && !this.loading) { this.page = this.cursors[this.page - 1] ? this.page - 1 : 0; this.load(false); } }
}
