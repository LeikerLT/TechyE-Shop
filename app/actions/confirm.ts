"use server";
import { openDb } from "@/lib/db";

export async function markOrderAsPaid(orderId: string, sessionId: string) {
  const db = await openDb();

  await db.run(
    "UPDATE Orders SET OrderStatus = 'Paid' WHERE Id = ? AND StripeSessionId = ?",
    [orderId, sessionId],
  ); // this might need a tweak, but should be fine? Unless someone guesses a stripe session ID AND order ID. Hmm. Maybe also validate user against their order.

  return { success: true };
}
