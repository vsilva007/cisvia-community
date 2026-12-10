import {Order} from './order.model';
import {Provider} from './provider.model';
import {Terminal} from './terminal.model';
import {Cae} from './cae.model';
import {ChargeOrderProduct} from './chargeOrderProduct.model';

export class ChargeOrder {

  static readonly STATUS_NEW: number = 0;
  static readonly STATUS_ASSIGNED: number = 1;
  static readonly STATUS_COMPLETE: number = 2;
  static readonly STATUS_ERROR: number = 4;
  static readonly STATUS_PLANIFIED: number = 5;
  static readonly STATUS_LOCKED: number = 7;
  static readonly STATUS_EXPIRED: number = 8;
  static readonly STATUS_CANCELLED: number = 9;
  static readonly BULK_EDITABLE_ATTRIBUTES: string[] = ['OPTIMAL_DATE', 'MODALITY', 'NOTES', 'PRIORITY'];

  constructor(
    public id: string,
    public fid: string,
    public code: string,
    public products: ChargeOrderProduct[],
    public order: Order,
    public provider: Provider,
    public expiration: number,
    public terminal: Terminal,
    public cae: Cae,
    public status: number,
    public duplicated: boolean,
    public notes: string,
    public modality: string,
    public historified: boolean,
    public optimalUseDate: number,
    public priority: number,
    public created: number,
    public updated: number,
    public editCode?: boolean,
    public editNotes?: boolean,
    public editModality?: boolean,
    public editExpiration?: boolean,
    public editOptimal?: boolean,
    public editPriority?: boolean,
  ) {
    this.editCode = false;
    this.editNotes = false;
    this.editModality = false;
    this.editExpiration = false;
    this.editOptimal = false;
    this.editPriority = false;
  }

  updateByAttribute(attribute: string, value: any) {
    switch (attribute) {
      case 'PRIORITY':
        this.priority = value;
        break;
      case 'MODALITY':
        this.modality = value;
        break;
      case 'NOTES':
        this.notes = value;
        break;
      case 'OPTIMAL_DATE':
        this.optimalUseDate = value;
        break;
    }
  }
}
