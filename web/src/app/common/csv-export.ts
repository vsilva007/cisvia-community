export interface CsvOptions {
  fieldSeparator?: string;
  decimalseparator?: string;
  headers?: string[];
  useBom?: boolean;
  showLabels?: boolean;
  nullToEmptyString?: boolean;
}

export function serializeCsv(rows: Record<string, unknown>[], options: CsvOptions = {}): string {
  const separator = options.fieldSeparator || ',';
  const cell = (value: unknown): string => {
    if (value == null) return '';
    if (typeof value === 'number') return String(value).replace('.', options.decimalseparator || '.');
    if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
    return '"' + String(value).replace(/"/g, '""') + '"';
  };
  const lines: string[] = [];
  if (options.headers?.length) {
    lines.push(options.headers.map(header => /["\r\n]/.test(header) || header.includes(separator) ? cell(header) : header).join(separator));
  }
  lines.push(...rows.map(row => Object.values(row).map(cell).join(separator)));
  return (options.useBom === false ? '' : '\ufeff') + lines.join('\r\n') + '\r\n';
}

export function downloadCsv(rows: Record<string, unknown>[], filename: string, options: CsvOptions): void {
  const url = URL.createObjectURL(new Blob([serializeCsv(rows, options)], {type: 'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.replace(/ /g, '_') + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
