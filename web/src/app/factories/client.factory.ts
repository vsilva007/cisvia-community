import {Client} from '../model/client.model';
import {LocationFactory} from './location.factory';

export class ClientFactory {
  public static createFromArray(array: any[]): Client[] {
    const objects: Client[] = [];
    array.forEach(function (object) {
      objects.push(ClientFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Client {
    return new Client(
      object.id,
      object.fid,
      object.name,
      object.type,
      object.clientCode,
      object.cif,
      object.locations ? LocationFactory.createFromArray(object.locations) : null
    );
  }
}
