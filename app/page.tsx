import Image from "next/image";
import ProductCarousel from "./components/ProductCarousel";
import { fetchProducts } from "@/lib/data";

export default async function Home() {
  const products = await fetchProducts();

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-black font-sans">
      <main className="flex flex-1 w-full flex-col items-center justify-center py-32 px-4 gap-16">
        <div className="flex flex-col items-center gap-6 text-center">
          <h1 className="text-4xl font-bold text-white">Techy-Eshop Store</h1>
          <p className="max-w-md text-lg text-white/80">
            Discover amazing tech products. Check out our featured selection
            below!
          </p>
        </div>

        {products && products.length > 0 && (
          <ProductCarousel products={products} />
        )}

        <a
          href="/products"
          className="rounded-full bg-primary px-8 py-3 text-lg font-bold text-black transition hover:bg-primary/90"
        >
          Browse All Products
        </a>
      </main>
    </div>
  );
}
