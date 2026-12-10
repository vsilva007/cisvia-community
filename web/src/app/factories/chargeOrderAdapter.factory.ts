import {ChargeOrderAdapter} from '../model/chargeOrderAdapter.model';
import {TerminalFactory} from './terminal.factory';
import {ChargeOrderProductFactory} from './chargeOrderProduct.factory';
import {ProviderFactory} from './provider.factory';

export class ChargeOrderAdapterFactory {
  public static createFromArray(array: any[]): ChargeOrderAdapter[] {
    const objects: ChargeOrderAdapter[] = [];
    array.forEach(function (object) {
      objects.push(ChargeOrderAdapterFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): ChargeOrderAdapter {
    return new ChargeOrderAdapter(
      object.id,
      object.fid,
      object.code,
      object.products ? ChargeOrderProductFactory.createFromArray(object.products) : undefined,
      object.provider ? ProviderFactory.createFromObject(object.provider) : undefined,
      object.terminal ? TerminalFactory.createFromObject(object.terminal) : undefined,
    );
  }
}
