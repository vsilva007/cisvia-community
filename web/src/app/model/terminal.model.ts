export class Terminal {
  constructor(
    public id: string,
    public fid: string,
    public name: string,
    public address: string,
    public latitude: number,
    public longitude: number,
    public propagateClientCode: boolean,
    public created?: number,
    public updated?: number
  ) {
  }
}
