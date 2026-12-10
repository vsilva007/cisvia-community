import {Component, Inject, OnInit} from '@angular/core';
import {TranslateService} from '@ngx-translate/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {Planning} from '../../model/planning.model';
import {CommonUtils} from '../../common/common.utils';
import {Constants} from '../../common/constants';
import {User} from '../../model/user.model';
import {format} from 'date-fns-legacy';
import {Status} from '../../model/status.model';
import {PlanningCommons} from '../../components/planning/planning.common';

@Component({
  standalone: false,
  selector: 'app-planning-details-and-actions',
  templateUrl: './planning-details-and-actions.component.html',
  styleUrls: ['./planning-details-and-actions.component.css']
})
export class PlanningDetailsAndActionsComponent implements OnInit {

  hasPermission = CommonUtils.hasPermission;
  constants = Constants;
  isPlanningDeletable = PlanningCommons.isPlanningDeletable;
  isPlanningEditable = PlanningCommons.isPlanningEditable;
  isPlanningSendable = PlanningCommons.isPlanningSendable;
  public user: User;

  dateFormat = format;
  formatTimestampToDateTime = CommonUtils.formatTimestampToDateTime;
  mapStatus = CommonUtils.mapStatus;
  mapStatusBadgeColor = CommonUtils.mapStatusBadgeColor;

  planning: Planning;
  orderStatuses: Status[];
  planningStatuses: Status[];

  constructor(
    private translate: TranslateService,
    private dialogRef: MatDialogRef<PlanningDetailsAndActionsComponent>,
    @Inject(MAT_DIALOG_DATA) data
  ) {
    this.user = data.user;
    this.planning = data.planning;
    this.orderStatuses = data.orderStatuses;
    this.planningStatuses = data.planningStatuses;
  }

  ngOnInit() {
  }

  confirm() {
    this.dialogRef.close(
      {
        status: false,
      }
    );
  }

  discard() {
    this.dialogRef.close(
      {
        status: false
      }
    );
  }

  onKeypress(event) {
    if (event.key === 'Enter') {
      this.confirm();
    }
  }

  edit() {
    this.dialogRef.close(
      {
        status: true,
        action: 'edit'
      });
  }

  delete() {
    this.dialogRef.close(
      {
        status: true,
        action: 'delete'
      });
  }

  send() {
    this.dialogRef.close(
      {
        status: true,
        action: 'send'
      });
  }
}
