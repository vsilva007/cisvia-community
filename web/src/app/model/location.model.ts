import {Base} from './base.model';
import {ClientAdapter} from './clientAdapter.model';

export class Location {
  constructor(
    public id: string,
    public fid: string,
    public name: string,
    public address: string,
    public latitude: number,
    public longitude: number,
    public contactName: string,
    public contactPhone: string,
    public hoseType: string,
    public connectionType: string,
    public notes: string,
    public basesList: Base[],
    public client?: ClientAdapter,
    public created?: number,
    public updated?: number
  ) {
  }
}
