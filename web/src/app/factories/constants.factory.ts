import {Constant} from '../model/constant.model';

export class ConstantFactory {
  public static createFromArray(array: any[]): Constant[] {
    const objects: Constant[] = [];
    array.forEach(function (object) {
      objects.push(ConstantFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Constant {
    return new Constant(object.id, object.name);
  }
}
