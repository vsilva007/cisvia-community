import {Planning} from '../model/planning.model';
import {UserFactory} from './user.factory';
import {PlanningTaskFactory} from './planningTask.factory';
import {OrderFactory} from './order.factory';

export class PlanningFactory {
  public static createFromArray(array: any[]): Planning[] {
    var objects: Planning[] = [];
    array.forEach(function (object) {
      objects.push(PlanningFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Planning {
    return new Planning(
      object.id,
      object.fid,
      object.user ? UserFactory.createFromObject(object.user) : null,
      object.order ? OrderFactory.createFromObject(object.order) : null,
      PlanningTaskFactory.createFromArray(object.planningTasks),
      object.notes,
      object.status,
      object.tsStart,
      object.tsEnd,
      object.historified,
      object.priority,
      object.created,
      object.updated
    );
  }
}
