import Link from "next/link";
import { auth } from "@/auth";
import { openDb } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function OrdersAdmin() {
  const db = await openDb();
  const session = await auth();
  const user = session?.user as any;
  const userRole = user?.userRole;
  if (!userRole || userRole !== "Admin") {
    redirect("/");
  }

  const orders = await db.all(`
    SELECT o.*, u.Email 
    FROM Orders o 
    JOIN Users u ON o.UserId = u.Id 
    ORDER BY o.Timestamp DESC
  `);

  return (
    <div className="p-8 text-white">
      <h1 className="text-2xl font-bold mb-6">Recent Sales</h1>
      <table className="w-full bg-white/5 rounded-xl overflow-hidden">
        <thead className="bg-white/10 text-tiny uppercase">
          <tr>
            <th className="p-4 text-left">Order ID</th>
            <th className="p-4 text-left">Customer</th>
            <th className="p-4 text-left">Amount</th>
            <th className="p-4 text-left">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.Id} className="border-t border-white/5">
              <td className="p-4 font-mono text-xs">
                <Link
                  href={`/admin/orders/${order.Id}`}
                  className="text-primary underline"
                >
                  {order.Id}
                </Link>
              </td>
              <td className="p-4">{order.Email}</td>
              <td className="p-4">{(order.TotalAmount / 100).toFixed(2)}€</td>
              <td className="p-4 text-success font-bold">
                {order.OrderStatus}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
