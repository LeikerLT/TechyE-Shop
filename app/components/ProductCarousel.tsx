"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Image,
} from "@nextui-org/react";
import { ProductProps } from "@/app/types/product";

interface ProductCarouselProps {
  products: ProductProps[];
}

export default function ProductCarousel({ products }: ProductCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  if (!products || products.length === 0) return null;

  const currentProduct = products[currentIndex];

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % products.length);
    setAutoPlay(false);
  };

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + products.length) % products.length);
    setAutoPlay(false);
  };

  useEffect(() => {
    if (!autoPlay) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % products.length);
    }, 5000); // 5 second interval

    return () => clearInterval(interval);
  }, [autoPlay, products.length]);

  return (
    // CSS animations so it doesn't look weird
    <div className="w-full max-w-2xl mx-auto px-4">
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        .carousel-item {
          animation: fadeIn 0.5s ease-in-out;
        }
      `}</style>
      <div className="relative">
        <Link href={`/product/${currentProduct.permalink}`}>
          <Card
            key={currentIndex}
            isPressable
            isHoverable
            className="w-full h-[400px] border border-white/10 carousel-item"
          >
            <CardHeader className="absolute z-10 top-0 left-0 right-0 flex-col items-start bg-black/40">
              <p className="text-white/90 text-sm uppercase font-bold">
                Featured Product
              </p>
            </CardHeader>
            <CardBody className="overflow-visible py-0 flex items-center justify-center">
              {currentProduct.media?.source && (
                <Image
                  src={currentProduct.media.source}
                  alt={currentProduct.name}
                  className="w-full h-full object-cover"
                  classNames={{
                    wrapper: "w-full h-full",
                  }}
                />
              )}
            </CardBody>
            <CardFooter className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col items-start">
              <div className="w-full">
                <h3 className="text-white text-lg font-bold">
                  {currentProduct.name}
                </h3>
                <p className="text-primary text-xl font-semibold">
                  {currentProduct.price.formatted_with_symbol}
                </p>
              </div>
            </CardFooter>
          </Card>
        </Link>

        {/* Nav */}
        <button
          onClick={goToPrev}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-16 z-20 bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition"
          aria-label="Previous product"
        >
          ←
        </button>

        <button
          onClick={goToNext}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-16 z-20 bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition"
          aria-label="Next product"
        >
          →
        </button>

        <div className="flex justify-center gap-2 mt-4">
          {products.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentIndex(index);
                setAutoPlay(false);
              }}
              className={`h-2 rounded-full transition-all ${
                index === currentIndex
                  ? "bg-white w-6"
                  : "bg-white/30 w-2 hover:bg-white/50"
              }`}
              aria-label={`Go to product ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
