import {Role} from './role.model';
import {Base} from './base.model';

export class User {
  constructor(
    public id: string,
    public fid: string,
    public name: string,
    public surname: string,
    public login: string,
    public password: string,
    public role: Role,
    public lastLogin: number,
    public loginCount: number,
    public basesList: Base[],
    public active: boolean,
    public photo?: string
  ) {
  }
}
