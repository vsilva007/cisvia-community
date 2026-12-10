import {HeptanStats} from '../model/heptanStats.model';

export class HeptanStatsFactory {
  public static createFromArray(array: any[]): HeptanStats[] {
    var objects: HeptanStats[] = [];
    array.forEach(function (object) {
      objects.push(HeptanStatsFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): HeptanStats {
    return new HeptanStats(
      object.countTotalData,
      object.countNotInformedData
    );
  }
}
