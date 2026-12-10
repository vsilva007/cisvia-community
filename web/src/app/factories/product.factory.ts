import {Product} from '../model/product.model';

export class ProductFactory {
  public static createFromArray(array: any[]): Product[] {
    var objects: Product[] = [];
    array.forEach(function (object) {
      objects.push(ProductFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Product {
    return new Product(
      object.id,
      object.fid,
      object.name
    );
  }
}
