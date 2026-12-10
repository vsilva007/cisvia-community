import {AfterViewChecked, Component, ViewContainerRef, ViewEncapsulation, DestroyRef, inject} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {timer, EMPTY, fromEvent} from 'rxjs';
import {auditTime, catchError, distinctUntilChanged, exhaustMap, filter, map, startWith} from 'rxjs/operators';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {environment} from '../../../environments/environment';
import {AuthorizationService} from '../../services/authorization.service';
import {Router} from '@angular/router';
import {ThemePreloaderService} from '../../services/themePreloader.service';
import {ToastrService} from 'ngx-toastr';

@Component({
  standalone: false,
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class MainComponent implements AfterViewChecked {
  private destroyRef = inject(DestroyRef);
  showBackToTop = false;

  constructor(
    private toastr: ToastrService, vcr: ViewContainerRef,
    private router: Router,
    private preloaderService: ThemePreloaderService,
    private http: HttpClient,
    private authorization: AuthorizationService
  ) {
    fromEvent(window, 'scroll', {passive: true}).pipe(
      auditTime(100),
      startWith(null),
      map(() => window.scrollY > 300),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(visible => this.showBackToTop = visible);
    timer(0, 30000).pipe(
      filter(() => this.authorization.isAuthenticated() && document.visibilityState === 'visible'),
      exhaustMap(() => this.http.post(environment.basePath + 'activity/heartbeat', {}, {withCredentials: true}).pipe(catchError(error => {
        if (error.status === 401) this.authorization.logout();
        return EMPTY;
      }))),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe();
  }

  scrollToTop(): void {
    window.scrollTo({top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    const target = window.innerWidth < 992 ? document.getElementById('menu_toggle') : document.querySelector<HTMLElement>('#sidebar-menu a.current-page');
    target?.focus({preventScroll: true});
  }

  ngAfterViewChecked(): void {
    // hide spinner once all loaders are completed
    if (this.preloaderService.displayed()) {
      this.preloaderService.hide();
    }
  }

}
