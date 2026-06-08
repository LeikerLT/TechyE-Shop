import ProductGrid from "@/app/components/ProductGrid";

import { fetchCategories, fetchProducts } from "@/lib/data";

export default async function ProductPage() {
  const products = await fetchProducts();
  const categories = await fetchCategories();

  return (
    <div>
      <ProductGrid products={products} categories={categories} />
    </div>
  );
}
