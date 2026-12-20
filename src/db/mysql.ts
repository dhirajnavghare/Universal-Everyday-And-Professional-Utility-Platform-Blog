import mysql, { type Pool } from "mysql2/promise";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import * as schema from "./schema";

let poolInstance: Pool | null = null;
let dbInstance: MySql2Database<typeof schema> | null = null;

export function isMysqlConfigured(): boolean {
  const mode = (process.env.DB_MODE || "auto").toLowerCase();
  if (mode === "file") return false;
  if (mode === "mysql") return true;
  return Boolean(process.env.MYSQL_HOST && process.env.MYSQL_DATABASE && process.env.MYSQL_USER);
}

export function getMysqlPool(): Pool {
  if (!poolInstance) {
    const host = process.env.MYSQL_HOST;
    const database = process.env.MYSQL_DATABASE;
    const user = process.env.MYSQL_USER;
    if (!host || !database || !user) {
      throw new Error(
        "MySQL is not configured. Set MYSQL_HOST, MYSQL_DATABASE, MYSQL_USER, and MYSQL_PASSWORD."
      );
    }
    poolInstance = mysql.createPool({
      host,
      port: Number(process.env.MYSQL_PORT || "3306"),
      database,
      user,
      password: process.env.MYSQL_PASSWORD || "",
      ssl: process.env.MYSQL_SSL === "true" ? { rejectUnauthorized: true } : undefined,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 25,
      connectTimeout: 10_000,
      enableKeepAlive: true,
      multipleStatements: false,
      timezone: "Z",
    });
  }
  return poolInstance;
}

export function getDrizzleDb(): MySql2Database<typeof schema> {
  if (!dbInstance) {
    dbInstance = drizzle(getMysqlPool(), { schema, mode: "default" });
  }
  return dbInstance;
}

export async function pingMysql(): Promise<boolean> {
  if (!isMysqlConfigured()) return true;
  const conn = await getMysqlPool().getConnection();
  try {
    await conn.ping();
    return true;
  } finally {
    conn.release();
  }
}

export async function closeMysqlPool(): Promise<void> {
  if (poolInstance) {
    const p = poolInstance;
    poolInstance = null;
    dbInstance = null;
    await p.end();
  }
}
