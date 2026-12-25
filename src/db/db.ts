export type SqlValue = string | number | null;

/**
 * The part of expo-sqlite's SQLiteDatabase the app uses. Queries take this
 * type, so tests can run them on the SQLite built into Node.
 */
export type Db = {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params: SqlValue[]): Promise<unknown>;
  getFirstAsync<T>(sql: string, params: SqlValue[]): Promise<T | null>;
  getAllAsync<T>(sql: string, params: SqlValue[]): Promise<T[]>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
};
