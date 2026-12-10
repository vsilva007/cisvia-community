import {PlanningTaskIncidenceNC} from './planningTaskIncidenceNC.model';

export class PlanningTask {

  static readonly TYPE_LOAD: number = 1;
  static readonly TYPE_UNLOAD: number = 2;

  static readonly STATUS_NEW: number = 0;
  static readonly STATUS_PROGRESS: number = 1;
  static readonly STATUS_COMPLETE: number = 2;
  static readonly STATUS_INCIDENCE: number = 3;
  static readonly STATUS_GENERATED: number = 9;


  constructor(
    public id: string,
    public fid: string,
    public planningId: string,
    public planningFid: string,
    public type: number,
    public clientName: string,
    public locationName: string,
    public terminalName: string,
    public caeNum: string,
    public caeName: string,
    public chargeOrderCode: string,
    public product: string,
    public quantity: number,
    public address: string,
    public latitude: number,
    public longitude: number,
    public tsPlanned: number,
    public tsReal: number,
    public status: number,
    public incidences: PlanningTaskIncidenceNC[],
    public created: number,
    public updated: number,
    public priority: number,
    public orderProductReference: string,
    public editStatus?: boolean
  ) {
    this.editStatus = false;
  }
}
