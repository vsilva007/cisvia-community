import {Cae} from './cae.model';
import {Terminal} from './terminal.model';
import {OrderClient} from './orderClient.model';
import {ChargeOrderAdapter} from './chargeOrderAdapter.model';

export class Order {

  static readonly STATUS_NEW: number = 0;
  static readonly STATUS_READY: number = 1;
  static readonly STATUS_COMPLETE: number = 2;
  static readonly STATUS_PLANIFIED: number = 3;
  static readonly STATUS_CONSTRUCTION: number = 4;
  static readonly STATUS_PLANIFIED_NO_OC: number = 5;

  constructor(
    public id: string,
    public fid?: string,
    public date?: number,
    public dateFrom?: number,
    public dateTo?: number,
    public terminal?: Terminal,
    public cae?: Cae,
    public clients?: OrderClient[],
    public status?: number,
    public notes?: string,
    public chargeOrders?: ChargeOrderAdapter[],
    public historified?: boolean,
    public created?: number,
    public updated?: number
  ) {
  }
}
