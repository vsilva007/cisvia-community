import {Summary} from '../model/summary.model';

export class SummaryFactory {
  public static createFromArray(array: any[]): Summary[] {
    var objects: Summary[] = [];
    array.forEach(function (object) {
      objects.push(SummaryFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Summary {
    return new Summary(
      object.id,
      object.date,
      object.base,
      object.licensePlate,
      object.countDeliveryNoteGeo,
      object.countDeliveryNoteNoGeo,
      object.statusValid,
      object.statusError,
      object.statusNoDeliveryNote,
      object.statusBadTruck,
      object.difference
    );
  }
}
