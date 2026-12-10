import {Base} from '../model/base.model';

export class BaseFactory {
  public static createFromArray(array: any[]): Base[] {
    const objects: Base[] = [];
    array.forEach(function (object) {
      objects.push(BaseFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Base {
    return new Base(
      object.id,
      object.fid,
      object.name,
      object.latitude,
      object.longitude
    );
  }
}
