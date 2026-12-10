import {Login} from '../model/login.model';

export class LoginFactory {
  public static createFromArray(array: any[]): Login[] {
    var objects: Login[] = [];
    array.forEach(function (object) {
      objects.push(LoginFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Login {
    return new Login(object.id);
  }

}
