import {PlanningTaskIncidenceNC} from '../model/planningTaskIncidenceNC.model';

export class PlanningTaskIncidenceNCFactory {
  public static createFromArray(array: any[]): PlanningTaskIncidenceNC[] {
    var objects: PlanningTaskIncidenceNC[] = [];
    array.forEach(function (object) {
      objects.push(PlanningTaskIncidenceNCFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): PlanningTaskIncidenceNC {
    return new PlanningTaskIncidenceNC(
      object.id,
      object.fid,
      object.notes,
      object.created,
      object.update
    );
  }
}
