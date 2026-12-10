import {AfterViewInit, ChangeDetectorRef, Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {ConfirmActionComponent} from '../confirm-action/confirm-action.component';
import {ChargeOrderProduct} from '../../model/chargeOrderProduct.model';

@Component({
  standalone: false,
  selector: 'app-confirm-charge-order-assignation',
  templateUrl: './confirm-charge-order-assignation.component.html',
  styleUrls: ['./confirm-charge-order-assignation.component.css']
})
export class ConfirmChargeOrderAssignationComponent implements OnInit, AfterViewInit {

  caeMatch: boolean;
  terminalMatch: boolean;
  dateMatch: boolean;
  matchFound: boolean;
  unmatchFound: boolean;
  productUnmatch: { unmatchResult: { chargeOrderProduct: ChargeOrderProduct }[] };
  surplus: number;
  optimalMismatch: boolean;

  constructor(
    private cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<ConfirmActionComponent>,
    @Inject(MAT_DIALOG_DATA) data) {
    this.caeMatch = data.caeMatch;
    this.terminalMatch = data.terminalMatch;
    this.dateMatch = data.dateMatch;
    this.matchFound = data.matchFound;
    this.unmatchFound = data.unmatchFound;
    this.productUnmatch = data.productUnmatch;
    this.surplus = data.surplus;
    this.optimalMismatch = data.optimalMismatch;
  }

  ngOnInit() {
  }

  ngAfterViewInit(): void {
    this.cdr.detectChanges();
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
