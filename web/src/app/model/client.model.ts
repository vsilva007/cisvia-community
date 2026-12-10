import {Location} from './location.model';

export class Client {
  constructor(
    public id: string,
    public fid: string,
    public name: string,
    public type: string,
    public clientCode: string,
    public cif: string,
    public locations: Location[]
  ) {
  }
}
