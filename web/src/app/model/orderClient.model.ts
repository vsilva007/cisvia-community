import {Client} from './client.model';
import {OrderProduct} from './orderProduct.model';
import {Location} from './location.model';

export class OrderClient {
  constructor(
    public id: string,
    public fid: string,
    public client: Client,
    public location: Location,
    public products: OrderProduct[]
  ) {
  }
}
