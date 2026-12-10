import {DashboardStatus} from '../model/dashboardStatus.model';

export class DashboardStatusFactory {
  public static createFromArray(array: any[]): DashboardStatus[] {
    var objects: DashboardStatus[] = [];
    array.forEach(function (object) {
      objects.push(DashboardStatusFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): DashboardStatus {
    return new DashboardStatus(
      object.status,
      object.count
    );
  }
}
