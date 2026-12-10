import {Permission} from './permission.model';

export class Role {
  constructor(
    public id: string,
    public fid: string,
    public type: string,
    public permissions: Permission[]
  ) {
  }
}
