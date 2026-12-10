import {Session} from '../model/session.model';

export class SessionFactory {
  public static createFromObject(object: any): Session {
    return new Session(object);
  }
}
