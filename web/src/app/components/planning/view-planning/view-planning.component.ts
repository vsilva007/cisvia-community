import {Component, OnInit} from '@angular/core';
import {User} from '../../../model/user.model';
import {PlanningService} from '../../../services/planning.service';
import {ToastrService} from 'ngx-toastr';
import {AuthorizationService} from '../../../services/authorization.service';
import {OrderService} from '../../../services/order.service';
import {CommonUtils} from '../../../common/common.utils';
import {ActivatedRoute, Router} from '@angular/router';
import {Location as BrowserLocation} from '@angular/common';
import {Planning} from '../../../model/planning.model';
import {UserService} from '../../../services/user.service';
import {forkJoin} from 'rxjs';
import {StatusService} from '../../../services/status.service';
import {Status} from '../../../model/status.model';
import {Constants} from '../../../common/constants';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {ViewOrderComponent} from '../../order/view-order/view-order.component';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-view-planning',
  templateUrl: './view-planning.component.html',
  styleUrls: ['./view-planning.component.css']
})
export class ViewPlanningComponent implements OnInit {

  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;
  constants = Constants;

  public users: User[] = [];
  planning: Planning;
  username: string;
  statuses: Status[];

  loading = true;

  constructor(
    private translate: TranslateService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private planningService: PlanningService,
    private orderService: OrderService,
    private userService: UserService,
    private statusService: StatusService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }


  ngOnInit() {
    this.route.params.subscribe(
      params => {
        forkJoin(
          this.statusService.get('planning'),
          this.planningService.getById({id: params['id']}),
          this.userService.getDrivers()
        ).subscribe(data => {
          this.statuses = data[0];
          this.planning = data[1];
          this.users = data[2];
          this.loading = false;
          this.getSelectedUserName();
        });
      }
    );
  }

  cancel() {
    this.location.back();
  }

  getSelectedUserName() {
    const user: User = this.users.find(u => u.id === this.planning.user.id);
    if (user) {
      this.username = user.name + ' ' + user.surname;
    }
  }

  showOrder(id: string) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.disableClose = false;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '85em';
    dialogConfig.data = {
      orderId: id,
    };

    this.dialog.open(ViewOrderComponent, dialogConfig);
  }

}
