import {Veosat} from '../model/veosat.model';

export class VeosatFactory {
  public static createFromArray(array: any[]): Veosat[] {
    var objects: Veosat[] = [];
    array.forEach(function (object) {
      objects.push(VeosatFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Veosat {
    return new Veosat(
      object.id,
      object.matricula,
      object.fecha,
      object.terminal,
      object.base,
      object.client,
      object.latitude,
      object.longitude,
      object.valid,
      object.inside,
      object.validPD,
      object.additionalInfo,
      object.status,
      object.critic,
      object.noPosition,
      object.tsProcessed,
      object.reviewStatus,
      object.reviewUser
    );
  }
}
