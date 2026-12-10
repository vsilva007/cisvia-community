import {Provider} from '../model/provider.model';
import {TerminalFactory} from './terminal.factory';

export class ProviderFactory {
  public static createFromArray(array: any[]): Provider[] {
    var objects: Provider[] = [];
    array.forEach(function (object) {
      objects.push(ProviderFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Provider {
    return new Provider(
      object.id,
      object.fid,
      object.name,
      object.providerCode,
      object.clientCode,
      object.terminals ? TerminalFactory.createFromArray(object.terminals) : null
    );
  }
}
