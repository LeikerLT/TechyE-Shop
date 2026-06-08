import cron from "node-cron";
import { openDb } from "@/lib/db";
import type { Connection } from "mysql2/promise";

let cleanupTaskStarted = false;

export function startCleanupCron() {
  if (cleanupTaskStarted) return;
  cleanupTaskStarted = true;

  // Daily deletion job
  cron.schedule("0 0 * * *", async () => {
    try {
      const db = await openDb();
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

      await db.transaction(async (conn: Connection) => {
        await conn.execute(
          `DELETE FROM OrderItems WHERE OrderId IN (
            SELECT Id FROM Orders 
            WHERE OrderStatus = 'Pending' 
            AND CreatedAt < ?
          )`,
          [oneDayAgo],
        );

        // Delete orders
        const [result] = await conn.execute(
          `DELETE FROM Orders 
           WHERE OrderStatus = 'Pending' 
           AND CreatedAt < ?`,
          [oneDayAgo],
        );

        console.log(
          `[Cron] Pending orders cleanup: ${(result as any).affectedRows || 0} orders deleted`,
        );
      });
    } catch (error) {
      console.error("[Cron] Cleanup failed:", error);
    }
  });

  console.log("[Cron] Pending orders cleanup scheduled for daily at 00:00 UTC");
}
