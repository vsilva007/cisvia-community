import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {ConfirmActionComponent} from '../confirm-action/confirm-action.component';

@Component({
  standalone: false,
  selector: 'app-append-or-restart',
  templateUrl: './append-or-restart.component.html',
  styleUrls: ['./append-or-restart.component.css']
})
export class AppendOrRestartComponent implements OnInit {


  message: string;

  constructor(
    private dialogRef: MatDialogRef<ConfirmActionComponent>,
    @Inject(MAT_DIALOG_DATA) data) {
    this.message = data.message;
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
