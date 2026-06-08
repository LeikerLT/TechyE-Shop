import { openDb } from "@/lib/db";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import ProductForm from "@/app/components/ProductForm";
import ProductManagement from "@/app/components/ProductManagement";

export default async function ManageProducts() {
  const session = await auth();
  const user = session?.user as any;
  const userRole = user?.userRole;
  if (!userRole || userRole !== "Admin") {
    redirect("/");
  }

  const db = await openDb();

  const products = await db.all(
    "SELECT p.*, c.Name as CategoryName FROM Products p LEFT JOIN ProductCategories c ON p.CategoryId = c.Id",
  );

  const categories = await db.all("SELECT * FROM ProductCategories");

  return (
    <div className="max-w-6xl mx-auto p-8 text-white">
      <h1 className="text-3xl font-bold mb-8">Manage Products</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1">
          <ProductForm categories={categories} />
        </div>

        <div className="lg:col-span-2">
          <ProductManagement
            initialProducts={products}
            categories={categories}
          />
        </div>
      </div>
    </div>
  );
}
