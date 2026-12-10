import {Component, Inject, OnInit} from '@angular/core';
import {Constants} from '../../common/constants';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {FindLocationComponent} from '../find-location/find-location.component';
import {OrderClient} from '../../model/orderClient.model';
import {Location} from '../../model/location.model';
import {Product} from '../../model/product.model';
import {Client} from '../../model/client.model';
import {OrderProduct} from '../../model/orderProduct.model';
import {ChargeOrderService} from '../../services/charge-order.service';
import {Order} from '../../model/order.model';

@Component({
  standalone: false,
  selector: 'app-view-order-client',
  templateUrl: './view-order-client.component.html',
  styleUrls: ['./view-order-client.component.css']
})
export class ViewOrderClientComponent implements OnInit {

  constants = Constants;

  order: Order;
  clients: Client[];
  locations: Location[];
  products: Product[];

  productList: { orderProduct: OrderProduct, orderClient: OrderClient }[] = [];

  loading = true;

  constructor(
    private dialogRef: MatDialogRef<FindLocationComponent>,
    @Inject(MAT_DIALOG_DATA) data,
    private chargeOrderService: ChargeOrderService
  ) {
    this.loading = true;
    this.order = data.order;
    this.clients = data.clients;
    this.locations = data.locations;
    this.products = data.products;
  }

  ngOnInit() {
    this.order.clients.forEach(orderClient => {
      orderClient.products.forEach(orderProduct => {
        this.productList.push({
          orderProduct: orderProduct,
          orderClient: orderClient
        });
      });
    });
    this.loading = false;
  }

  cancel() {
    this.dialogRef.close();
  }

  getClientNameById(id: string): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    const ob = this.clients.find(c => c.id === id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

  getLocationNameById(id: string): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    const ob = this.locations.find(c => c.id === id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

  getProductNameById(id: string): string {
    let name: string = Constants.DEFAULT_NO_VALUE_STRING;
    const ob = this.products.find(c => c.id === id);
    if (ob) {
      name = ob.name;
    }
    return name;
  }

}
