import {OrderClient} from '../model/orderClient.model';
import {OrderProductFactory} from './orderProduct.factory';
import {ClientFactory} from './client.factory';
import {LocationFactory} from './location.factory';

export class OrderClientFactory {
  public static createFromArray(array: any[]): OrderClient[] {
    var objects: OrderClient[] = [];
    array.forEach(function (object) {
      objects.push(OrderClientFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): OrderClient {
    return new OrderClient(
      object.id,
      object.fid,
      object.client ? ClientFactory.createFromObject(object.client) : null,
      object.location ? LocationFactory.createFromObject(object.location) : null,
      object.products ? OrderProductFactory.createFromArray(object.products) : null,
    );
  }
}
