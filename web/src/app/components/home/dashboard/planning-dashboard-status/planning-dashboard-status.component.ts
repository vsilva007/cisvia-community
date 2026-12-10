import {Component, OnInit} from '@angular/core';
import {CommonUtils} from '../../../../common/common.utils';
import {AuthorizationService} from '../../../../services/authorization.service';
import {Status} from '../../../../model/status.model';
import {TranslateService} from '@ngx-translate/core';
import {DashboardService} from '../../../../services/dashboard.service';
import {DashboardStatus} from '../../../../model/dashboardStatus.model';
import {forkJoin} from 'rxjs';
import {StatusService} from '../../../../services/status.service';

@Component({
  standalone: false,
  selector: 'app-planning-dashboard-status',
  templateUrl: './planning-dashboard-status.component.html',
  styleUrls: ['./planning-dashboard-status.component.css']
})
export class PlanningDashboardStatusComponent implements OnInit {

  loading: boolean = true;
  orderByStatus: DashboardStatus[] = [];
  statuses: Status[];
  total: number = 0;

  constructor(
    private translate: TranslateService,
    private authorizationService: AuthorizationService,
    private dashboardService: DashboardService,
    private statusService: StatusService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    forkJoin(
      this.dashboardService.getStatus(DashboardService.PLANNING_BYSTATUS),
      this.statusService.get('planning'),
    ).subscribe(data => {
      this.orderByStatus = data[0];
      this.statuses = data[1];
      this.total = this.orderByStatus.reduce((sum, item) => sum + item.count, 0);
      this.loading = false;
    });

  }

  statusLabel(status: number): string {
    return CommonUtils.getTranslation(this.translate, CommonUtils.mapStatus(status, this.statuses).toUpperCase());
  }
}
