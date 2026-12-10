import {PlanningTask} from '../model/planningTask.model';

export class PlanningTaskFactory {
  public static createFromArray(array: any[]): PlanningTask[] {
    var objects: PlanningTask[] = [];
    array.forEach(function (object) {
      objects.push(PlanningTaskFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): PlanningTask {
    return new PlanningTask(
      object.id,
      object.fid,
      object.planningId,
      object.planningFid,
      object.type,
      object.clientName,
      object.locationName,
      object.terminalName,
      object.caeNum,
      object.caeName,
      object.chargeOrderCode,
      object.product,
      object.quantity,
      object.address,
      object.latitude,
      object.longitude,
      object.tsPlanned,
      object.tsReal,
      object.status,
      undefined,
      object.created,
      object.updated,
      object.priority,
      object.orderProductReference
    );
  }
}
