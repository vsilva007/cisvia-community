import {ProductFactory} from './product.factory';
import {OrderProduct} from '../model/orderProduct.model';

export class OrderProductFactory {
  public static createFromArray(array: any[]): OrderProduct[] {
    var objects: OrderProduct[] = [];
    array.forEach(function (object) {
      objects.push(OrderProductFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): OrderProduct {
    return new OrderProduct(
      object.id,
      object.fid,
      object.product ? ProductFactory.createFromObject(object.product) : null,
      object.quantity,
      0,
      object.matched,
      object.matchedQuantity,
      object.matchedChargeOrderProductId_csv,
      object.shippedQuantity,
      object.unloadedQuantity,
      object.confirmedQuantity
    );
  }
}
