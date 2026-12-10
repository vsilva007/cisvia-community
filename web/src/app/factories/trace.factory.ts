import {Trace} from '../model/trace.model';
import {OrderFactory} from './order.factory';
import {ChargeOrderFactory} from './chargeOrder.factory';
import {UserFactory} from './user.factory';

export class TraceFactory {
  public static createFromArray(array: any[]): Trace[] {
    var objects: Trace[] = [];
    array.forEach(function (object) {
      objects.push(TraceFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Trace {
    return new Trace(
      object.id,
      object.fid,
      object.actionId,
      object.order ? OrderFactory.createFromObject(object.order) : undefined,
      object.chargeOrder ? ChargeOrderFactory.createFromObject(object.chargeOrder) : undefined,
      object.user ? UserFactory.createFromObject(object.user) : undefined,
      object.timestamp
    );
  }
}
