import {ProductQuantity} from '../model/productQuantity.model';

export class ProductQuantityFactory {
  public static createFromArray(array: any[]): ProductQuantity[] {
    var objects: ProductQuantity[] = [];
    array.forEach(function (object) {
      objects.push(ProductQuantityFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): ProductQuantity {
    return new ProductQuantity(
      object.productId,
      object.type,
      object.loadedQuantity,
      object.unloadedQuantity,
      object.shippedQuantity,
      object.confirmedQuantity
    );
  }
}
