"use server";

import Stripe from "stripe";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { openDb } from "@/lib/db";
import { auth } from "@/auth";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function createCheckoutSession(product: {
  name: string;
  priceCents: number;
  id: number;
  amount: number;
}) {
  const headerList = await headers();
  const origin = headerList.get("origin");

  // ADD ORDER TO DB
  const db = await openDb();
  const authSession = await auth();
  if (!authSession?.user) throw new Error("Unauthorized");

  const userRow = await db.get("SELECT Id FROM Users WHERE Email = ?", [
    authSession.user.email,
  ]);

  if (!userRow) {
    throw new Error("User record not found in database");
  }
  const userId = userRow.Id;
  const totalAmount = product.priceCents * product.amount;
  const orderResult = await db.run(
    `INSERT INTO Orders (UserId, OrderStatus, TotalAmount, Timestamp) 
     VALUES (?, 'Pending', ?, NOW())`,
    [userId, totalAmount],
  );
  const orderId = (orderResult as any).insertId;
  await db.run(
    `INSERT INTO OrderItems (OrderId, ProductId, Price, Quantity) VALUES (?, ?, ?, ?)`,
    [orderId, product.id, product.priceCents, product.amount],
  );

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "eur",
          product_data: {
            name: product.name,
          },
          unit_amount: Math.round(product.priceCents),
        },
        quantity: product.amount,
      },
    ],

    success_url: `${origin}/success?order_id=${orderId}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/`,
  });
  await db.run("UPDATE Orders SET StripeSessionId = ? WHERE Id = ?", [ // TODO: Add transaction block
    session.id,
    orderId,
  ]);
  if (session.url) {
    redirect(session.url);
  }
}

export async function createMultiItemCheckoutSession(items: any[]) {
  const db = await openDb();
  const authSession = await auth();
  if (!authSession?.user) throw new Error("Unauthorized");

  const userRow = await db.get("SELECT Id FROM Users WHERE Email = ?", [
    authSession.user.email,
  ]);

  if (!userRow) {
    throw new Error("User record not found in database");
  }
  const userId = userRow.Id;
  const totalAmount = items.reduce(
    (acc, item) => acc + item.priceCents * item.quantity,
    0,
  );
  const orderResult = await db.run(
    `INSERT INTO Orders (UserId, OrderStatus, TotalAmount, Timestamp) 
     VALUES (?, 'Pending', ?, NOW())`,
    [userId, totalAmount],
  );
  const orderId = (orderResult as any).insertId;
  for (const item of items) {
    await db.run(
      `INSERT INTO OrderItems (OrderId, ProductId, Price, Quantity) VALUES (?, ?, ?, ?)`,
      [orderId, item.id, item.priceCents, item.quantity],
    );
  }

  const headerList = await headers();
  const origin = headerList.get("origin");
  const stripeSession = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: items.map((item) => ({
      price_data: {
        currency: "eur",
        product_data: { name: item.name },
        unit_amount: Math.round(item.priceCents),
      },
      quantity: item.quantity,
    })),
    success_url: `${origin}/success?order_id=${orderId}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cart`,
  });

  await db.run("UPDATE Orders SET StripeSessionId = ? WHERE Id = ?", [
    stripeSession.id,
    orderId,
  ]);

  if (stripeSession.url) redirect(stripeSession.url);
}
