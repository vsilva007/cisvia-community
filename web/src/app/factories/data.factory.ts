import {Data} from '../model/data.model';

export class DataFactory {
  public static createFromArray(array: any[]): Data[] {
    var objects: Data[] = [];
    array.forEach(function (object) {
      objects.push(DataFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Data {
    return new Data(
      object.name,
      object.date,
      object.count
    );
  }
}
