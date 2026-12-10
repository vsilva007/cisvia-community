export class Permission {
  constructor(
    public id: number,
    public fid: string,
    public code: number,
    public name: string,
    public created: number,
    public updated: number
  ) {
  }
}
