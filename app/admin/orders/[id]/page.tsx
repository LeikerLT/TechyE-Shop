import Link from "next/link";
import { auth } from "@/auth";
import { openDb } from "@/lib/db";
import { redirect } from "next/navigation";
import { OrderItemProps, OrderProps } from "@/app/types/order";
import { updateOrderShipping } from "@/app/actions/admin";

export default async function AdminOrderDetail({
  params,
}: {
  params: { id: string };
}) {
  var orderId = Number((await params).id);
  const db = await openDb();
  const session = await auth();
  const user = session?.user as any;
  const userRole = user?.userRole;
  if (!userRole || userRole !== "Admin") {
    redirect("/");
  }

  if (Number.isNaN(orderId) || orderId <= 0) {
    redirect("/");
  }

  const order = await db.get<OrderProps & { Email: string }>(
    `SELECT o.*, u.Email
     FROM Orders o
     JOIN Users u ON o.UserId = u.Id
     WHERE o.Id = ?`,
    [orderId],
  );

  if (!order) {
    redirect("/");
  }

  const items = await db.all<OrderItemProps>(
    `SELECT oi.*, p.Name, p.ImageUrl
     FROM OrderItems oi
     LEFT JOIN Products p ON oi.ProductId = p.Id
     WHERE oi.OrderId = ?`,
    [orderId],
  );

  return (
    <div className="p-8 text-white">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Admin Order #{order.Id}</h1>
          <p className="text-sm text-white/60">Customer: {order.Email}</p>
        </div>
        <Link
          href="/admin/orders"
          className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10"
        >
          Back to orders
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] mb-8">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold mb-4">Order details</h2>
          <p className="text-sm text-white/70 mb-2">
            <span className="font-semibold">Status:</span> {order.OrderStatus}
          </p>
          <p className="text-sm text-white/70 mb-2">
            <span className="font-semibold">Amount:</span>{" "}
            {(order.TotalAmount / 100).toFixed(2)}€
          </p>
          <p className="text-sm text-white/70 mb-2">
            <span className="font-semibold">Placed:</span>{" "}
            {order.Timestamp
              ? new Date(order.Timestamp).toLocaleString()
              : "N/A"}
          </p>
          <p className="text-sm text-white/70 mb-2">
            <span className="font-semibold">Stripe session:</span>{" "}
            {order.StripeSessionId || "N/A"}
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold mb-4">Shipping</h2>
          <form action={updateOrderShipping} className="space-y-4">
            <input type="hidden" name="orderId" value={order.Id} />
            <div>
              <label className="block text-sm text-white/70 mb-2">
                <span className="font-semibold">Tracking #</span>
                <input
                  name="trackingNumber"
                  defaultValue={order.TrackingNumber ?? ""}
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/20 px-4 py-3 text-white outline-none focus:border-primary"
                  placeholder="Tracking number"
                />
              </label>
            </div>
            <div>
              <label className="block text-sm text-white/70 mb-2">
                <span className="font-semibold">Tracking URL</span>
                <input
                  name="trackingUrl"
                  defaultValue={order.TrackingUrl ?? ""}
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/20 px-4 py-3 text-white outline-none focus:border-primary"
                  placeholder="https://..."
                />
              </label>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500"
            >
              Save shipping info and mark Shipped
            </button>
          </form>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-lg font-semibold mb-4">Items</h2>
        <div className="space-y-4">
          {items.length === 0 ? (
            <p className="text-white/60">No items found for this order.</p>
          ) : (
            items.map((item) => (
              <div
                key={item.Id}
                className="flex flex-col gap-2 rounded-3xl border border-white/5 bg-white/5 p-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold">
                      {item.Name || `Product ${item.ProductId}`}
                    </p>
                    <p className="text-sm text-white/60">
                      Qty: {item.Quantity}
                    </p>
                  </div>
                  <p className="font-mono text-sm">
                    {(item.Price / 100).toFixed(2)}€
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
