import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {FindLocationComponent} from '../find-location/find-location.component';
import {ChargeOrderProduct} from '../../model/chargeOrderProduct.model';

@Component({
  standalone: false,
  selector: 'app-view-order-product',
  templateUrl: './view-order-product.component.html',
  styleUrls: ['./view-order-product.component.css']
})
export class ViewOrderProductComponent implements OnInit {

  products: ChargeOrderProduct[];
  prices: number[];
  totalQuantity: number;
  totalPrice: number;
  loading: boolean = true;

  constructor(
    private dialogRef: MatDialogRef<FindLocationComponent>,
    @Inject(MAT_DIALOG_DATA) data
  ) {
    this.products = data.products;
    this.prices = new Array(this.products.length).fill(0);
  }

  ngOnInit() {
    this.resetForm();
    this.loading = false;
  }

  resetForm() {
    this.products.forEach((product, index) => {
      this.prices[index] = product.price;
    });
    this.evalTotalQuantity();
    this.evalTotalPrice();
  }

  evalTotalQuantity() {
    let sum: number = 0;
    this.products.forEach(p => sum += p.quantity);
    this.totalQuantity = sum;
  }

  evalTotalPrice() {
    let sum: number = 0;
    this.prices.forEach(p => sum += p);
    this.totalPrice = sum;
  }

  confirmForm() {
    this.dialogRef.close({update: true, prices: this.prices});
  }

  cancel() {
    this.dialogRef.close({update: false});
  }

  pricesChange(chargeOrderProduct: ChargeOrderProduct, event: any) {
    let index = this.products.findIndex(cop => cop.id === chargeOrderProduct.id);

    if (!event.target.value) {
      this.prices[index] = 0;
    }

    this.evalTotalPrice();
  }

  findProductIndex(chargeOrderProduct: ChargeOrderProduct): number {
    return this.products.findIndex(cop => cop.id === chargeOrderProduct.id);
  }
}
