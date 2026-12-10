import {PlanningTaskIncidence} from '../model/planningTaskIncidence.model';
import {PlanningTaskFactory} from './planningTask.factory';

export class PlanningTaskIncidenceFactory {
  public static createFromArray(array: any[]): PlanningTaskIncidence[] {
    var objects: PlanningTaskIncidence[] = [];
    array.forEach(function (object) {
      objects.push(PlanningTaskIncidenceFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): PlanningTaskIncidence {
    return new PlanningTaskIncidence(
      object.id,
      object.fid,
      object.notes,
      object.planningTask ? PlanningTaskFactory.createFromObject(object.planningTask) : undefined,
      object.created,
      object.updated
    );
  }
}
