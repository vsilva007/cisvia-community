export class Veosat {

  static readonly STATUS_VALID: number = 1;
  static readonly STATUS_NODELIVERYNOTE: number = -3;
  static readonly STATUS_BADTRUCK: number = -2;
  static readonly STATUS_ERROR: number = -1;

  constructor(
    public id: string,
    public matricula: string,
    public fecha: number,
    public terminal: string,
    public base: string,
    public client: string,
    public latitude: number,
    public longitude: number,
    public valid: boolean,
    public inside: boolean,
    public validPD: boolean,
    public additionalInfo: string,
    public status: number,
    public critic: boolean,
    public noPosition: boolean,
    public tsProcessed: number,
    public reviewStatus: number,
    public reviewUser: string,
    public editReviewStatus?: boolean
  ) {
    this.editReviewStatus = false;
  }
}
