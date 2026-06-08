"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Image, Button, Chip, Divider, ButtonGroup } from "@nextui-org/react";
import { ProductProps } from "../types/product";
import { createCheckoutSession } from "@/app/actions/stripe";
import { useCart } from "@/context/CartContext";

export interface ProductDetailProps {
  ProductInfo: ProductProps;
}
export default function ProductDetail({ ProductInfo }: ProductDetailProps) {
  const [quantity, setQuantity] = useState(1);
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const { addToCart } = useCart();

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        <div className="flex justify-center bg-default-50 rounded-2xl overflow-hidden shadow-sm">
          <Image
            alt={ProductInfo.name}
            className="w-full h-auto object-cover max-h-[600px]"
            src={ProductInfo.media.source}
            radius="none"
          />
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Chip
              color="primary"
              variant="flat"
              size="sm"
              className="uppercase font-bold"
            >
              {ProductInfo.category || "Uncategorized"}
            </Chip>
            <h1 className="text-4xl font-bold text-default-900">
              {ProductInfo.name}
            </h1>
            <p className="text-2xl font-semibold text-primary">
              {ProductInfo.price.formatted_with_symbol}
            </p>
          </div>

          <Divider />

          <p className="text-default-500 leading-relaxed whitespace-pre-wrap">
            {ProductInfo.description}
          </p>

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <span className="text-default-600 font-medium">Quantity:</span>
              <div className="flex items-center border-1 border-default-200 rounded-lg">
                <button
                  className="px-4 py-2 hover:bg-default-100 transition-colors"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  {" "}
                  -{" "}
                </button>
                <span className="px-4 font-bold">{quantity}</span>
                <button
                  className="px-4 py-2 hover:bg-default-100 transition-colors"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  {" "}
                  +{" "}
                </button>
              </div>
            </div>
            {isAuthenticated ? (
              <ButtonGroup>
                <Button
                  color="primary"
                  variant="solid"
                  size="lg"
                  className="w-full md:w-max font-bold px-12 mt-4 bg-blue-600"
                  onPress={
                    /*() => {console.log(`Adding ${quantity} to cart`); alert(`Added ${quantity} ${ProductInfo.name}(s) to your cart!`);}*/
                    async () => {
                      await createCheckoutSession({
                        name: ProductInfo.name,
                        priceCents: ProductInfo.price.unformatted * 100,
                        amount: quantity,
                        id: ProductInfo.id,
                      });
                    }
                  }
                >
                  Buy Now
                </Button>

                <Button
                  color="primary"
                  variant="solid"
                  size="lg"
                  className="w-full md:w-max font-bold px-12 mt-4 bg-yellow-600"
                  onPress={() => {
                    addToCart(ProductInfo, quantity);
                    alert(
                      `Added ${quantity} ${ProductInfo.name}(s) to your cart!`,
                    );
                  }}
                >
                  Add to Cart
                </Button>
              </ButtonGroup>
            ) : (
              <Button
                color="primary"
                variant="solid"
                size="lg"
                className="w-full md:w-max font-bold px-12 mt-4 bg-red-600"
                onPress={() => {
                  alert(`Please login to add products to the cart.`);
                }}
              >
                Login to Purchase
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
