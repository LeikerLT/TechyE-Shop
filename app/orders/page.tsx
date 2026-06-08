import Link from "next/link";
import { auth } from "@/auth";
import { openDb } from "@/lib/db";
import { redirect } from "next/navigation";
import { OrderProps } from "@/app/types/order";

export const dynamic = "force-dynamic";

export default async function UserOrders() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/");
  }

  const db = await openDb();

  // Get the user's ID
  const user = await db.get("SELECT Id FROM Users WHERE Email = ?", [
    session.user.email,
  ]);

  if (!user) {
    redirect("/");
  }

  // Get all orders for this user with their items
  const orders = await db.all<OrderProps>(
    `
    SELECT o.*, 
           GROUP_CONCAT(CONCAT(oi.ProductId, ':', p.Name, ':', oi.Quantity) SEPARATOR ';') as items
    FROM Orders o
    LEFT JOIN OrderItems oi ON o.Id = oi.OrderId
    LEFT JOIN Products p ON oi.ProductId = p.Id
    WHERE o.UserId = ?
    GROUP BY o.Id
    ORDER BY o.Timestamp DESC
  `,
    [user.Id],
  );

  return (
    <div className="p-8 text-white">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-white/5 rounded-xl p-8 text-center">
          <p className="text-white/60">No orders yet. Start shopping!</p>
        </div>
      ) : (
        <table className="w-full bg-white/5 rounded-xl overflow-hidden">
          <thead className="bg-white/10 text-tiny uppercase">
            <tr>
              <th className="p-4 text-left">Order ID</th>
              <th className="p-4 text-left">Items</th>
              <th className="p-4 text-left">Amount</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const itemsList = order.items
                ? order.items
                    .split(";")
                    .map((item: string) => {
                      const [, name, qty] = item.split(":");
                      return `${name} (x${qty})`;
                    })
                    .join(", ")
                : "No items";

              return (
                <tr key={order.Id} className="border-t border-white/5">
                  <td className="p-4 font-mono text-xs">
                    <Link
                      href={`/orders/${order.Id}`}
                      className="text-primary underline"
                    >
                      {order.Id}
                    </Link>
                  </td>
                  <td className="p-4 text-sm">{itemsList}</td>
                  <td className="p-4">
                    {(order.TotalAmount / 100).toFixed(2)}€
                  </td>
                  <td className="p-4 text-success font-bold">
                    {order.OrderStatus}
                  </td>
                  <td className="p-4 text-sm text-white/60">
                    {order.Timestamp
                      ? new Date(order.Timestamp).toLocaleDateString()
                      : "N/A"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
