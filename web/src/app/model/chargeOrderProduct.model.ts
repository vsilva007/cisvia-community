import {Product} from './product.model';

export class ChargeOrderProduct {
  constructor(
    public id: string,
    public fid: string,
    public product?: Product,
    public quantity?: number,
    public price?: number,
    // public matched?: boolean, //unused
    // public matchedQuantity?: number, //unused
    public loadedQuantity?: number,
    public confirmedQuantity?: number
  ) {
  }
}
