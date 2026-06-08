import { openDb } from "@/lib/db";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

import CategoriesPageComponent from "@/app/components/CategoriesPageComponent";

export default async function ManageCategories() {
  const session = await auth();
  if ((session?.user as any)?.userRole !== "Admin") redirect("/");

  const db = await openDb();
  const categories = await db.all(
    "SELECT * FROM ProductCategories ORDER BY Id DESC",
  );

  return <CategoriesPageComponent initialCategories={categories} />;
}
