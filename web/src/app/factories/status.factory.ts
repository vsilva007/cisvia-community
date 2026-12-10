import {Status} from '../model/status.model';

export class StatusFactory {
  public static createFromArray(array: any[]): Status[] {
    var objects: Status[] = [];
    array.forEach(function (object) {
      objects.push(StatusFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Status {
    return new Status(object.id, object.name);
  }
}
