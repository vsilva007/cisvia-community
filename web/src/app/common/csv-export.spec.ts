import {serializeCsv} from './csv-export';

describe('CSV export', () => {
  it('preserves semicolon columns, decimal commas, nulls and quoted strings', () => {
    expect(serializeCsv([{client: 'A; "B"', liters: 12.5, notes: null}], {
      fieldSeparator: ';', decimalseparator: ',', useBom: false, headers: ['Client', 'Liters', 'Notes']
    })).toBe('Client;Liters;Notes\r\n"A; ""B""";12,5;\r\n');
  });

  it('preserves Unicode, multiline fields and optional BOM', () => {
    expect(serializeCsv([{name: 'Distribución\nCisvia'}])).toBe('\ufeff"Distribución\nCisvia"\r\n');
  });
});
