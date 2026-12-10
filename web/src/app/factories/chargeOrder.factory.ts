import {ChargeOrder} from '../model/chargeOrder.model';
import {Constants} from '../common/constants';
import {Order} from '../model/order.model';
import {OrderFactory} from './order.factory';
import {ProviderFactory} from './provider.factory';
import {TerminalFactory} from './terminal.factory';
import {CaeFactory} from './cae.factory';
import {ChargeOrderProductFactory} from './chargeOrderProduct.factory';

export class ChargeOrderFactory {
  public static createFromArray(array: any[]): ChargeOrder[] {
    const objects: ChargeOrder[] = [];
    array.forEach(function (object) {
      objects.push(ChargeOrderFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): ChargeOrder {
    let order: Order = new Order(Constants.DEFAULT_UUID_VALUE);
    if (object.order) {
      order = OrderFactory.createFromObject(object.order);
    }

    return new ChargeOrder(
      object.id,
      object.fid,
      object.code,
      object.products ? ChargeOrderProductFactory.createFromArray(object.products) : undefined,
      order,
      object.provider ? ProviderFactory.createFromObject(object.provider) : undefined,
      object.expiration,
      object.terminal ? TerminalFactory.createFromObject(object.terminal) : undefined,
      object.cae ? CaeFactory.createFromObject(object.cae) : undefined,
      object.status,
      object.duplicated,
      object.notes,
      object.modality,
      object.historified,
      object.optimalUseDate,
      object.priority,
      object.created,
      object.updated
    );
  }
}
