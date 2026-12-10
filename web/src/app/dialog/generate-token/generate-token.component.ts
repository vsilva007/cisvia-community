import {Component, Inject} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';

@Component({
  standalone: false,
  selector: 'app-confirm-delete',
  templateUrl: './generate-token.component.html',
  styleUrls: ['./generate-token.component.css']
})
export class GenerateTokenComponent {
  token: string;

  constructor(
    private dialogRef: MatDialogRef<GenerateTokenComponent>,
    @Inject(MAT_DIALOG_DATA) data) {
    this.token = data.token;
  }

  close() {
    this.dialogRef.close(false);
  }

}
