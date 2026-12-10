import {Component, OnInit, DestroyRef, inject, TemplateRef} from '@angular/core';
import {AuthorizationService} from '../../../../services/authorization.service';
import {TranslateService} from '@ngx-translate/core';
import {User} from '../../../../model/user.model';
import {DashboardService} from '../../../../services/dashboard.service';
import {forkJoin, timer, EMPTY, of} from 'rxjs';
import {catchError, exhaustMap} from 'rxjs/operators';
import {MatDialog} from '@angular/material/dialog';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';

@Component({
  standalone: false,
  selector: 'app-home-dashboard',
  templateUrl: './home-dashboard.component.html',
  styleUrls: ['./home-dashboard.component.css']
})
export class HomeDashboardComponent implements OnInit {
  private destroyRef = inject(DestroyRef);

  public user: User;
  business: any;
  technical: any;
  googleUsage: any;
  insightsLoading = true;

  constructor(
    private dialog: MatDialog,
    private translate: TranslateService,
    private authorizationService: AuthorizationService,
    private dashboardService: DashboardService,
  ) {
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.user = this.authorizationService.getCurrentUser();
    if ((this.user.login === 'admin' || this.user.role?.type === 'DEMO')) {
      timer(0, 60000).pipe(exhaustMap(() => forkJoin([
        this.dashboardService.getInsights('businessInsights'),
        this.dashboardService.getInsights('technicalInsights'),
        this.dashboardService.getGoogleUsage().pipe(catchError(() => of(null)))
      ]).pipe(catchError(() => { this.insightsLoading = false; return EMPTY; }))), takeUntilDestroyed(this.destroyRef)).subscribe(([business, technical, googleUsage]) => {
        this.business = business;
        this.technical = technical;
        this.googleUsage = googleUsage;
        this.insightsLoading = false;
      }, () => this.insightsLoading = false);
    }
  }

  expandReport(template: TemplateRef<any>) {
    this.dialog.open(template, {width: '100vw', maxWidth: '100vw', height: '100dvh', panelClass: 'report-fullscreen', ariaLabel: this.translate.instant('FULLSCREEN_REPORT'), enterAnimationDuration: '0ms', exitAnimationDuration: '0ms', autoFocus: true, restoreFocus: true});
  }

  completionRate(): number {
    return this.business?.plannings ? Math.round(this.business.completedPlannings * 100 / this.business.plannings) : 0;
  }

}
