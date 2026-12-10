import {Location} from '../model/location.model';
import {BaseFactory} from './base.factory';
import {ClientAdapterFactory} from './clientAdapter.factory';

export class LocationFactory {

  public static createFromArray(array: any[]): Location[] {
    var objects: Location[] = [];
    array.forEach(function (object) {
      objects.push(LocationFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Location {
    return new Location(
      object.id,
      object.fid,
      object.name,
      object.address,
      object.latitude,
      object.longitude,
      object.contactName,
      object.contactPhone,
      object.hoseType,
      object.connectionType,
      object.notes,
      object.basesList ? BaseFactory.createFromArray(object.basesList) : null,
      object.client ? ClientAdapterFactory.createFromObject(object.client) : null,
      object.created,
      object.updated
    );
  }
}
