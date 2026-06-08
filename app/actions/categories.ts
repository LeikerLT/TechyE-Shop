"use server";
import { openDb } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function addCategory(formData: FormData) {
  const db = await openDb();
  const name = formData.get("name") as string;

  if (!name) return { error: "Name is required" };

  await db.run("INSERT INTO ProductCategories (Name) VALUES (?)", [name]);

  revalidatePath("/admin/products");
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function editCategory(categoryId: number, newName: string) {
  const db = await openDb();

  if (!newName || newName.trim() === "") {
    return { success: false, error: "Category name cannot be empty" };
  }

  // Check if new name is already category
  const existingCategory = await db.get(
    "SELECT Id FROM ProductCategories WHERE Name = ? AND Id != ?",
    [newName, categoryId],
  );

  if (existingCategory) {
    return {
      success: false,
      error: "A category with this name already exists",
    };
  }

  // Use transaction to ensure consistency
  return await db.transaction(async (conn) => {
    // Create new category
    const [result] = await conn.execute(
      "INSERT INTO ProductCategories (Name) VALUES (?)",
      [newName],
    );

    const newCategoryId = (result as any).insertId;

    // Move all products from old category to new category
    await conn.execute(
      "UPDATE Products SET CategoryId = ? WHERE CategoryId = ?",
      [newCategoryId, categoryId],
    );

    // Delete old category
    await conn.execute("DELETE FROM ProductCategories WHERE Id = ?", [
      categoryId,
    ]);

    return { success: true };
  });
}

export async function deleteCategory(categoryId: number) {
  const db = await openDb();

  try {
    await db.transaction(async (conn) => {
      // Set all products with this category to have NULL category
      await conn.execute(
        "UPDATE Products SET CategoryId = NULL WHERE CategoryId = ?",
        [categoryId],
      );

      // Delete the category
      await conn.execute("DELETE FROM ProductCategories WHERE Id = ?", [
        categoryId,
      ]);
    });

    revalidatePath("/admin/products");
    revalidatePath("/admin/categories");
    return { success: true };
  } catch (error) {
    console.error("Delete category error:", error);
    return { success: false, error: "Failed to delete category" };
  }
}
