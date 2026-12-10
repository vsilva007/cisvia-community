import {Component, Inject, OnInit} from '@angular/core';
import {ConfirmActionComponent} from '../confirm-action/confirm-action.component';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';

@Component({
  standalone: false,
  selector: 'app-notification',
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.css']
})
export class NotificationComponent implements OnInit {

  text: string;
  needUserDecision: boolean = true;

  constructor(
    private dialogRef: MatDialogRef<ConfirmActionComponent>,
    @Inject(MAT_DIALOG_DATA) data) {
    this.text = data.text;
    if (data.needUserDecision != undefined) {
      this.needUserDecision = data.needUserDecision;
    }
  }

  ngOnInit() {
  }

  confirm() {
    this.dialogRef.close(true);
  }

  discard() {
    this.dialogRef.close(false);
  }

  onKeypress(event) {
    if (event.key === 'Enter') {
      this.confirm();
    }
  }

}
