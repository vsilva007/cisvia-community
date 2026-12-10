import {Order} from '../model/order.model';
import {TerminalFactory} from './terminal.factory';
import {CaeFactory} from './cae.factory';
import {OrderClientFactory} from './orderClient.factory';
import {ChargeOrderAdapterFactory} from './chargeOrderAdapter.factory';

export class OrderFactory {
  public static createFromArray(array: any[]): Order[] {
    var objects: Order[] = [];
    array.forEach(function (object) {
      objects.push(OrderFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Order {
    return new Order(
      object.id,
      object.fid,
      object.date,
      object.dateFrom,
      object.dateTo,
      object.terminal ? TerminalFactory.createFromObject(object.terminal) : null,
      object.cae ? CaeFactory.createFromObject(object.cae) : null,
      object.clients ? OrderClientFactory.createFromArray(object.clients) : null,
      object.status,
      object.notes,
      object.chargeOrders ? ChargeOrderAdapterFactory.createFromArray(object.chargeOrders) : null,
      object.historified,
      object.created,
      object.updated
    );
  }
}
