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
  /** Set with .dev.vars on this computer and with a Cloudflare secret online. Never in code. */
  AUTH_SECRET?: string;
  /** The first password of the account in ADMIN (accounts.ts). Kept the same way, never in code. */
  ADMIN_PASSWORD?: string;
}
