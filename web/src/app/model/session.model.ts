import {User} from './user.model';
import {UserFactory} from '../factories/user.factory';

export class Session {
  public user: User;

  constructor(
    userAccount: any
  ) {
    this.user = UserFactory.createFromObject(userAccount);
  }
}
