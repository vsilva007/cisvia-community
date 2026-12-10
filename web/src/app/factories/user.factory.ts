import {User} from '../model/user.model';
import {RoleFactory} from './role.factory';
import {BaseFactory} from './base.factory';

export class UserFactory {
  public static createFromArray(array: any[]): User[] {
    const objects: User[] = [];
    array.forEach(function (object) {
      objects.push(UserFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): User {
    return new User(
      object.id,
      object.fid,
      object.name,
      object.surname,
      object.login,
      object.password,
      object.role ? RoleFactory.createFromObject(object.role) : null,
      object.lastLogin,
      object.loginCount,
      object.basesList ? BaseFactory.createFromArray(object.basesList) : null,
      object.active,
      object.photo
    );
  }
}
