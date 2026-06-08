"use client";

import { useCart } from "@/context/CartContext";
import { Button, Card, CardBody, Image, Divider } from "@nextui-org/react";
import Link from "next/link";
import { createMultiItemCheckoutSession } from "@/app/actions/stripe";

export default function CartPage() {
  const { cart, removeFromCart, clearCart } = useCart();

  const subtotalCents = cart.reduce(
    (acc, item) => acc + item.price.unformatted * 100 * item.quantity,
    0,
  );
  const formattedSubtotal = (subtotalCents / 100).toFixed(2);

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <h1 className="text-2xl font-bold text-white">Your cart is empty</h1>
        <Button as={Link} href="/products" color="primary" variant="flat">
          Continue Shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 text-white">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 flex flex-col gap-4">
          {cart.map((item) => (
            <Card
              key={item.id}
              className="bg-white/5 border-1 border-white/10 p-2"
            >
              <CardBody className="flex flex-row items-center gap-4">
                <Image
                  src={item.media.source}
                  width={80}
                  height={80}
                  className="object-cover rounded-lg"
                />
                <div className="flex-grow">
                  <h3 className="font-bold text-lg">{item.name}</h3>
                  <p className="text-default-400 text-small uppercase">
                    {item.category}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="font-bold text-primary">
                    {item.price.formatted_with_symbol} x {item.quantity}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-tiny text-danger hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>

        <div className="flex flex-col gap-6">
          <Card className="bg-white/5 border-1 border-white/10 p-6 h-fit">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            <div className="flex justify-between mb-2">
              <span className="text-default-400">Subtotal</span>
              <span>{formattedSubtotal}€</span>
            </div>
            <div className="flex justify-between mb-4">
              <span className="text-default-400">Shipping</span>
              <span className="text-success">Free</span>
            </div>
            <Divider className="my-4 bg-white/10" />
            <div className="flex justify-between items-center mb-6">
              <span className="text-lg font-bold">Total</span>
              <span className="text-2xl font-bold text-primary">
                {formattedSubtotal}€
              </span>
            </div>

            <Button
              className="bg-blue-600 text-white font-bold h-14 text-lg"
              onPress={async () => {
                clearCart(); // Remove from cart, easier than doing it on checkout
                // TODO: Implement cart clearing elsewhere - might wanna keep the cart until checkout is successful, for both better UX and to avoid issues with cancelling checkout etc

                await createMultiItemCheckoutSession(
                  cart.map((item) => ({
                    name: item.name,
                    priceCents: item.price.unformatted * 100,
                    id: item.id,
                    quantity: item.quantity,
                  })),
                );
              }}
            >
              Checkout
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
