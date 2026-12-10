import {Role} from '../model/role.model';
import {PermissionFactory} from './permissions.factory';

export class RoleFactory {
  public static createFromArray(array: any[]): Role[] {
    var objects: Role[] = [];
    array.forEach(function (object) {
      objects.push(RoleFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Role {
    return new Role(
      object.id,
      object.fid,
      object.type,
      PermissionFactory.createFromArray(object.permissions)
    );
  }
}
