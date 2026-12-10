import {Lock} from '../model/lock.model';

export class LockFactory {
  public static createFromArray(array: any[]): Lock[] {
    var objects: Lock[] = [];
    array.forEach(function (object) {
      objects.push(LockFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Lock {
    return new Lock(
      object.id,
      object.name
    );
  }
}
