import { openDb } from "@/lib/db";
import { ProductProps } from "@/app/types/product";

export async function fetchProducts(): Promise<ProductProps[]> {
  const db = await openDb();

  const rows = await db.all(
    "SELECT p.*, c.Name as CategoryName FROM Products p LEFT JOIN ProductCategories c ON p.CategoryId = c.Id",
  );

  return rows.map((row) => ({
    id: row.Id,
    name: row.Name,
    permalink: row.Id,
    description: row.Description || "No description available.",
    price: {
      formatted_with_symbol: `${(row.Price / 100).toFixed(2)}€`,
      unformatted: row.Price / 100,
    },
    media: {
      source:
        row.ImageUrl ||
        "https://previews.123rf.com/images/latkun/latkun1712/latkun171200130/92172856-empty-transparent-background-seamless-pattern.jpg",
    },
    category: row.CategoryName || "No Category",
  }));
}

export async function fetchById(id: number): Promise<ProductProps> {
  // Hacky thing to not duplicate jankiness
  var products = await fetchProducts();
  return products.find((product) => product.id === id) as ProductProps;
}

export async function fetchCategories() {
  const db = await openDb();

  return await db.all("SELECT * FROM ProductCategories ORDER BY Name ASC");
}
