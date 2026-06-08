import mysql from "mysql2/promise";
import type {
  ResultSetHeader,
  RowDataPacket,
  Connection,
} from "mysql2/promise";

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST ?? "127.0.0.1",
  port: Number(process.env.MYSQL_PORT ?? 3306),
  user: process.env.MYSQL_USER ?? "root",
  password: process.env.MYSQL_PASSWORD ?? "",
  database: process.env.MYSQL_DATABASE ?? "cripstore",
  waitForConnections: true,
  connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT ?? 10),
  queueLimit: 0,
});

export async function openDb() {
  return {
    get: async <T extends RowDataPacket = RowDataPacket>(
      sql: string,
      params: any[] = [],
    ) => {
      const [rows] = await pool.execute<T[]>(sql, params);
      return rows[0];
    },
    all: async <T extends RowDataPacket = RowDataPacket>(
      sql: string,
      params: any[] = [],
    ) => {
      const [rows] = await pool.execute<T[]>(sql, params);
      return rows;
    },
    run: async (sql: string, params: any[] = []) => {
      const [result] = await pool.execute<ResultSetHeader>(sql, params);
      return result;
    },
    transaction: async <T>(callback: (conn: Connection) => Promise<T>) => {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        const result = await callback(conn);
        await conn.commit();
        return result;
      } catch (error) {
        await conn.rollback();
        throw error;
      } finally {
        conn.release();
      }
    },
  };
}
