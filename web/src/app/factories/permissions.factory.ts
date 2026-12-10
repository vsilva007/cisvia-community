import {Permission} from '../model/permission.model';

export class PermissionFactory {
  public static createFromArray(array: any[]): Permission[] {
    var objects: Permission[] = [];
    array.forEach(function (object) {
      objects.push(PermissionFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Permission {
    return new Permission(
      object.id,
      object.fid ? object.fid : '',
      object.code,
      object.name,
      object.created,
      object.updated
    );
  }
}
