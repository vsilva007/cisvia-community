import {Cae} from '../model/cae.model';

export class CaeFactory {
  public static createFromArray(array: any[]): Cae[] {
    const objects: Cae[] = [];
    array.forEach(function (object) {
      objects.push(CaeFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Cae {
    return new Cae(
      object.id,
      object.fid,
      object.num,
      object.name
    );
  }
}
