import {Order} from './order.model';
import {ChargeOrder} from './chargeOrder.model';
import {User} from './user.model';

export class Trace {
  constructor(
    public id: string,
    public fid: string,
    public actionId: number,
    public order: Order,
    public chargeOrder: ChargeOrder,
    public user: User,
    public timestamp: number
  ) {
  }
}
