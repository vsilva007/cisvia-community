import {DemoAccessService} from './services/demo-access.service';
import {PrimeNG} from 'primeng/config';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {Component, inject} from '@angular/core';
import {DialogChromeService} from './services/dialog-chrome.service';
// import {SlimLoadingBarService} from "ng2-slim-loading-bar";
import {NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router} from '@angular/router';
import {TranslateService} from '@ngx-translate/core';
import {AuthorizationService} from './services/authorization.service';

@Component({
  standalone: false,
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  private readonly dialogChrome = inject(DialogChromeService);
  private sub: any;
  title: string;
  notificationOptions: any = {
    timeOut: 3000,
    lastOnBottom: false,
    showProgressBar: true,
    pauseOnHover: true,
    clickToClose: true,
    position: ['top', 'right']
  };
  loadingBarOptions: any = {
    color: '#FF0000',
    height: '2px',
  };

  constructor(
    public demoAccess: DemoAccessService,
    private authorizationService: AuthorizationService,
    // private slimLoader: SlimLoadingBarService,
    private router: Router,
    private translate: TranslateService,
    private primeNG: PrimeNG
  ) {

    this.translate.onDefaultLangChange.pipe(takeUntilDestroyed()).subscribe(event => {
      document.documentElement.lang = event.lang;
      if (event.translations.PRIMENG) this.primeNG.setTranslation({...event.translations.PRIMENG, aria: {...this.primeNG.translation.aria, ...event.translations.PRIMENG.aria}});
    });
    this.translate.setDefaultLang(this.authorizationService.getLanguage());

    this.sub = this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        // this.slimLoader.start();
        return true;

      } else if (event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError) {
        this.demoAccess.refresh();
      }
    }, (error: any) => {
      // this.slimLoader.complete();
    });
  }
}
