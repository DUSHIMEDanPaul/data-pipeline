export enum DataSource {
  CRYPTO = 'CRYPTO',
  WEATHER = 'WEATHER',
  SPORTS = 'SPORTS'
}

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning';
}

export interface TableRow {
  [key: string]: string | number | boolean | null;
}

export interface GeneratedCode {
  python: string;
  sql: string;
}

export enum Step {
  EXTRACT = 'EXTRACT',
  TRANSFORM = 'TRANSFORM',
  LOAD = 'LOAD',
  ANALYZE = 'ANALYZE'
}