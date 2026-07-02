import { readFileSync } from 'fs';
import { parse } from 'csv-parse/sync';

export function parseCsvFile(filePath: string): Record<string, string>[] {
  const content = readFileSync(filePath, 'utf-8');
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    relax_quotes: true,
    relax_column_count: true,
  });
}
