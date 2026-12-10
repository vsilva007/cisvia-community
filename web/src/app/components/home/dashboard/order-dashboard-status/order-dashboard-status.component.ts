import {Component, OnInit} from '@angular/core';
import {AuthorizationService} from '../../../../services/authorization.service';
import {TranslateService} from '@ngx-translate/core';
import {DashboardService} from '../../../../services/dashboard.service';
import {forkJoin} from 'rxjs';
import {DashboardStatus} from '../../../../model/dashboardStatus.model';
import {CommonUtils} from '../../../../common/common.utils';
import {Status} from '../../../../model/status.model';
import {StatusService} from '../../../../services/status.service';

@Component({
  standalone: false,
  selector: 'app-order-dashboard-status',
  templateUrl: './order-dashboard-status.component.html',
  styleUrls: ['./order-dashboard-status.component.css']
})
export class OrderDashboardStatusComponent implements OnInit {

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
      this.dashboardService.getStatus(DashboardService.ORDER_BYSTATUS),
      this.statusService.get('order'),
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
