import ProductDetail from "@/app/components/ProductDetail";

import { fetchById } from "@/lib/data";

export default async function ProductPage({
  params,
}: {
  params: { id: string };
}) {
  var productId = (await params).id;

  var product = await fetchById(parseInt(productId));

  return (
    <div>
      <ProductDetail ProductInfo={product} />
    </div>
  );
}
