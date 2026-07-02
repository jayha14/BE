import { join } from 'path';

export function getSeedersDir(): string {
  return join(process.cwd(), 'seeders');
}

export function getSeederFilePath(filename: string): string {
  return join(getSeedersDir(), filename);
}
