export class HeptanStats {

  public percent: number;

  constructor(
    public countTotalData: number,
    public countNotInformedData: number
  ) {
    this.percent = 100 - (countNotInformedData * 100 / countTotalData);
  }
}
