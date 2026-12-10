export class SummaryDatesFactory {
  public static createFromArray(array: any[]): number[] {
    var objects: number[] = [];
    array.forEach(function (object) {
      objects.push(SummaryDatesFactory.createFromObject(object));
    });
    return objects;
  }

  public static createFromObject(object: any): number {
    return object;
  }
}
