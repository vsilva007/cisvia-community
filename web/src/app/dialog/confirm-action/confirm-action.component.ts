import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';

@Component({
  standalone: false,
  selector: 'app-confirm-delete',
  templateUrl: './confirm-action.component.html',
  styleUrls: ['./confirm-action.component.css']
})
export class ConfirmActionComponent implements OnInit {

  entity: string;
  verb: string;
  ids: { id, name }[];
  fids: string[];
  showedFids: string[] = [];


  baseSelector = '.selector';

  constructor(
    private dialogRef: MatDialogRef<ConfirmActionComponent>,
    @Inject(MAT_DIALOG_DATA) data) {
    this.entity = data.entity;
    this.verb = data.verb.toLowerCase();
    this.ids = data.ids;
    this.fids = data.fids;
  }

  ngOnInit() {
    this.onScroll(); // starts scroll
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

  onScroll() {
    this.showedFids = this.fids.slice(0, this.showedFids.length + 20);
  }

}
