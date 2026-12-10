import {combineTrendSeries, TrendSeries} from './trend-chart.component';

describe('dashboard trend data', () => {
  const day = (date: number) => new Date(2026, 8, date).getTime();
  const series = (values: TrendSeries['values']): TrendSeries => ({label: '', color: '', values});

  it('sorts days, preserves completed-only days and fills missing series with zero', () => {
    const input = [series([{date: day(3), count: 9}, {date: day(1), count: 4}]), series([{date: day(2), count: 3}])];
    const original = JSON.stringify(input);
    expect(combineTrendSeries(input)).toEqual([
      {date: day(1), counts: [4, 0]}, {date: day(2), counts: [0, 3]}, {date: day(3), counts: [9, 0]}
    ]);
    expect(JSON.stringify(input)).toBe(original);
  });

  it('combines duplicate entries for the same local day', () => {
    expect(combineTrendSeries([series([{date: day(1), count: 2}, {date: day(1) + 3600000, count: 5}])]))
      .toEqual([{date: day(1), counts: [7]}]);
  });

  it('handles empty data and ignores invalid dates and counts', () => {
    expect(combineTrendSeries([])).toEqual([]);
    expect(combineTrendSeries([series([{date: 'invalid', count: 3}, {date: day(1), count: NaN}])])).toEqual([]);
  });
});
