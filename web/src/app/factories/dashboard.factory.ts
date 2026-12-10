import {Dashboard} from '../model/dashboard.model';

export class DashboardFactory {
  public static createFromArray(array: any[]): Dashboard[] {
    var objects: Dashboard[] = [];
    array.forEach(function (object) {
      objects.push(DashboardFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Dashboard {
    return new Dashboard(
      object.date,
      object.count
    );
  }
}
