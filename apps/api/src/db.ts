/* The small part of the Cloudflare D1 interface this project uses. */
export type Value = string | number | null | ArrayBuffer;
export interface Statement {
  bind(...values: Value[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}
export interface Database {
  prepare(sql: string): Statement;
  /** Runs every statement in one transaction. */
  batch(statements: Statement[]): Promise<{ meta: { changes: number } }[]>;
}
export interface Env {
  DB: Database;
  /** Set with .dev.vars on this computer. Online it is optional: a Cloudflare secret makes stored passwords harder to guess if the database ever leaks. Changing it later breaks them. */
  AUTH_SECRET?: string;
}
