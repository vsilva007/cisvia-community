import {Component, Inject, OnInit} from '@angular/core';
import {Location as BrowserLocation} from '@angular/common';
import {AuthorizationService} from '../../../services/authorization.service';
import {Order} from '../../../model/order.model';
import {ToastrService} from 'ngx-toastr';
import {OrderService} from '../../../services/order.service';
import {ActivatedRoute, Router} from '@angular/router';
import {CommonUtils} from '../../../common/common.utils';
import {Constants} from '../../../common/constants';
import {Status} from '../../../model/status.model';
import {forkJoin} from 'rxjs';
import {StatusService} from '../../../services/status.service';
import {ViewLocationComponent} from '../../location/location/view-location/view-location.component';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {TranslateService} from '@ngx-translate/core';
import {format} from 'date-fns-legacy';

@Component({
  standalone: false,
  selector: 'app-view-order',
  templateUrl: './view-order.component.html',
  styleUrls: ['./view-order.component.css']
})
export class ViewOrderComponent implements OnInit {

  dateFormat = format;
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;
  constants = Constants;

  public order: Order;
  statuses: Status[];

  loading = true;
  data: any;
  showButtons = true;

  constructor(
    private translate: TranslateService,
    private dialogRef: MatDialogRef<ViewLocationComponent>,
    @Inject(MAT_DIALOG_DATA) data,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private router: Router,
    private location: BrowserLocation,
    private authorizationService: AuthorizationService,
    private orderService: OrderService,
    private statusService: StatusService,
  ) {
    this.loading = true;
    this.translate.setDefaultLang(this.authorizationService.getLanguage());
    this.data = data;
  }

  ngOnInit() {
    if (this.data.orderId) {
      this.showButtons = false;
      this.getData(this.data.orderId);
    } else {
      this.route.params.subscribe(
        params => {
          this.getData(params['id']);
        });
    }
  }

  private getData(id: string) {
    forkJoin(
      [this.statusService.get('order'),
        this.orderService.getById({id: id})]
    ).subscribe(data => {
      this.statuses = data[0];
      this.order = data[1];
      this.loading = false;
    });
  }

  cancel() {
    this.location.back();
  }

  close() {
    this.dialogRef.close();
  }
}
