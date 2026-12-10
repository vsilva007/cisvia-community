import {Product} from './product.model';

export class OrderProduct {
  constructor(
    public id: string,
    public fid: string,
    public product?: Product,
    public quantity?: number,
    public price?: number, //unused
    public matched?: boolean,
    public matchedQuantity?: number,
    public matchedChargeOrderProductId_csv?: string,
    public shippedQuantity?: number,
    public unloadedQuantity?: number,
    public confirmedQuantity?: number
  ) {
  }
}
