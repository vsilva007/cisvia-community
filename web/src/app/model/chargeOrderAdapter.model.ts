import {Terminal} from './terminal.model';
import {ChargeOrderProduct} from './chargeOrderProduct.model';
import {Provider} from './provider.model';

export class ChargeOrderAdapter {
  constructor(
    public id: string,
    public fid: string,
    public code: string,
    public products: ChargeOrderProduct[],
    public provider: Provider,
    public terminal: Terminal
  ) {
  }
}
