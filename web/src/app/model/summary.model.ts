export class Summary {
  constructor(
    public id: string,
    public date: number,
    public base: string,
    public licensePlate: string,
    public countDeliveryNoteGeo: number,
    public countDeliveryNoteNoGeo: number,
    public statusValid: number,
    public statusError: number,
    public statusNoDeliveryNote: number,
    public statusBadTruck: number,
    public dif: number,
  ) {
  }
}
