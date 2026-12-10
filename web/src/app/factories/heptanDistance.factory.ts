import {HeptanDistance} from '../model/heptanDistance.model';

export class HeptanDistanceFactory {

  public static createFromArray(array: any[]): HeptanDistance[] {
    var objects: HeptanDistance[] = [];
    array.forEach(function (object) {
      objects.push(HeptanDistanceFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): HeptanDistance {
    return new HeptanDistance(
      object.location,
      object.distance
    );
  }
}
