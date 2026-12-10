import {Component, OnInit} from '@angular/core';
import {Location as BrowserLocation} from '@angular/common';
import {ChargeOrder} from '../../../model/chargeOrder.model';
import {AuthorizationService} from '../../../services/authorization.service';
import {ToastrService} from 'ngx-toastr';
import {ActivatedRoute, Router} from '@angular/router';
import {CommonUtils} from '../../../common/common.utils';
import {ChargeOrderService} from '../../../services/charge-order.service';
import {Constants} from '../../../common/constants';
import {Status} from '../../../model/status.model';
import {forkJoin} from 'rxjs';
import {StatusService} from '../../../services/status.service';
import {MatDialog, MatDialogConfig} from '@angular/material/dialog';
import {ViewOrderComponent} from '../../order/view-order/view-order.component';
import {TranslateService} from '@ngx-translate/core';

@Component({
  standalone: false,
  selector: 'app-view-charge-order',
  templateUrl: './view-charge-order.component.html',
  styleUrls: ['./view-charge-order.component.css']
})
export class ViewChargeOrderComponent implements OnInit {

  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;
  constants = Constants;

  public chargeOrder: ChargeOrder;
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
    private chargeOrderService: ChargeOrderService,
    private statusService: StatusService
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
  }

  ngOnInit() {
    this.route.params.subscribe(
      params => {
        forkJoin(
          this.statusService.get('chargeOrder'),
          this.chargeOrderService.getById({id: params['id']})
        ).subscribe(data => {
          this.statuses = data[0];
          this.chargeOrder = data[1];
          this.loading = false;
        });
      });
  }

  cancel() {
    this.location.back();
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
