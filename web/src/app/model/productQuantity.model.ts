export class ProductQuantity {
  constructor(
    public productId: string,
    public type: number,
    public loadedQuantity: number,
    public unloadedQuantity: number,
    public shippedQuantity: number,
    public confirmedQuantity: number,
  ) {
  }
}
