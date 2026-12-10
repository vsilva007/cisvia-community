import {ClientAdapter} from '../model/clientAdapter.model';

export class ClientAdapterFactory {

  public static createFromObject(object: any): ClientAdapter {
    return new ClientAdapter(
      object.id,
      object.fid,
      object.name,
      object.type,
      object.clientCode,
      object.cif
    );
  }
}
