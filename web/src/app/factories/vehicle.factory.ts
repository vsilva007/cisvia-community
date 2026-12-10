import {Vehicle} from '../model/vehicle.model';

export class VehicleFactory {
  public static createFromArray(array: any[]): Vehicle[] {
    var objects: Vehicle[] = [];
    array.forEach(function (object) {
      objects.push(VehicleFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): Vehicle {
    return new Vehicle(
      object.matricula
    );
  }
}
