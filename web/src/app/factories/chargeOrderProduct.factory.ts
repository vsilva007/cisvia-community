import {ProductFactory} from './product.factory';
import {ChargeOrderProduct} from '../model/chargeOrderProduct.model';

export class ChargeOrderProductFactory {
  public static createFromArray(array: any[]): ChargeOrderProduct[] {
    const objects: ChargeOrderProduct[] = [];
    array.forEach(function (object) {
      objects.push(ChargeOrderProductFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): ChargeOrderProduct {
    return new ChargeOrderProduct(
      object.id,
      object.fid,
      object.product ? ProductFactory.createFromObject(object.product) : null,
      object.quantity,
      object.price,
      object.loadedQuantity,
      object.confirmedQuantity,
    );
  }
}
