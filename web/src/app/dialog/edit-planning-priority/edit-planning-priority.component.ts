import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {TranslateService} from '@ngx-translate/core';
import {Planning} from '../../model/planning.model';
import {Constants} from '../../common/constants';
import {format} from 'date-fns-legacy';
import {OrderClient} from '../../model/orderClient.model';

@Component({
  standalone: false,
  selector: 'app-edit-planning-priority',
  templateUrl: './edit-planning-priority.component.html',
  styleUrls: ['./edit-planning-priority.component.css']
})
export class EditPlanningPriorityComponent implements OnInit {

  dateFormat = format;

  planning: Planning;
  planningForUserAndDate: Planning[];

  constructor(
    private translate: TranslateService,
    private dialogRef: MatDialogRef<EditPlanningPriorityComponent>,
    @Inject(MAT_DIALOG_DATA) data
  ) {
    this.planning = data.planning;
    this.planningForUserAndDate = data.planningForUserAndDate;
  }

  ngOnInit() {
  }

  confirm() {
    this.dialogRef.close(
      {
        status: true,
        planningPriorities: this.planningForUserAndDate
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

  evalTextColor(planning: Planning): string {
    if (planning.id === Constants.DEFAULT_UUID_VALUE || planning.id === this.planning.id) {
      return '#F39C11';
    } else {
      return '#000000';
    }
  }

  printClient(c: OrderClient): string {
    return '• ' + c.client.name + ' - ' + c.location.name;
  }

}
