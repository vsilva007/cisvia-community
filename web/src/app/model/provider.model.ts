import {Terminal} from './terminal.model';

export class Provider {
  constructor(
    public id: string,
    public fid: string,
    public name: string,
    public providerCode: string,
    public clientCode: string,
    public terminals: Terminal[]
  ) {
  }
}
