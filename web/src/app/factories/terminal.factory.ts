import {Terminal} from '../model/terminal.model';

export class TerminalFactory {
  public static createFromArray(array: any[]): Terminal[] {
    var objects: Terminal[] = [];
    array.forEach(function (object) {
      objects.push(TerminalFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Terminal {
    return new Terminal(
      object.id,
      object.fid,
      object.name,
      object.address,
      object.latitude,
      object.longitude,
      object.propagateClientCode,
      object.created,
      object.updated
    );
  }
}
