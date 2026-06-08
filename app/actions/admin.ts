"use server";
import { openDb } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

export async function addProduct(formData: FormData) {
  const db = await openDb();
  const name = formData.get("name") as string;
  const price = Math.round(parseFloat(formData.get("price") as string) * 100); // to cents
  const categoryId = formData.get("categoryId");
  const description = formData.get("description") as string;

  let imageUrl = "";

  // Handle file upload
  const imageFile = formData.get("imageFile") as File | null;
  if (imageFile && imageFile.size > 0) {
    // Validate image size limit (20MB)
    const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB in bytes
    if (imageFile.size > MAX_FILE_SIZE) {
      return {
        success: false,
        error: `File size exceeds 20MB limit (${(imageFile.size / 1024 / 1024).toFixed(2)}MB)`,
      };
    }

    try {
      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Create uploads directory if not exists
      const uploadsDir = join(process.cwd(), "public", "uploads");
      if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
      }

      // Generate name
      const timestamp = Date.now();
      const ext = imageFile.name.split(".").pop() || "jpg";
      const filename = `${timestamp}-${Math.random().toString(36).substring(7)}.${ext}`;
      const filepath = join(uploadsDir, filename);

      // Save file
      await writeFile(filepath, buffer);
      imageUrl = `/uploads/${filename}`;
    } catch (error) {
      console.error("File upload error:", error);
      return { success: false, error: "Failed to upload image" };
    }
  } else {
    // Use provided URL as db entry value
    imageUrl = formData.get("imageUrl") as string;
  }

  if (!imageUrl) {
    return { success: false, error: "No image provided" };
  }

  if (price <= 0)
    return { success: false, error: "Price must be greater than 0" };

  await db.run(
    "INSERT INTO Products (Name, Price, ImageUrl, CategoryId, Description) VALUES (?, ?, ?, ?, ?)",
    [name, price, imageUrl, categoryId, description],
  );

  revalidatePath("/");
  return { success: true };
}

export async function updateOrderShipping(formData: FormData) {
  const orderId = Number(formData.get("orderId"));
  const trackingNumber = String(formData.get("trackingNumber") ?? "").trim();
  const trackingUrl = String(formData.get("trackingUrl") ?? "").trim();

  if (
    Number.isNaN(orderId) ||
    orderId <= 0 ||
    !trackingNumber ||
    !trackingUrl
  ) {
    return;
  }

  const db = await openDb();
  await db.run(
    "UPDATE Orders SET TrackingNumber = ?, TrackingUrl = ?, OrderStatus = 'Shipped' WHERE Id = ?",
    [trackingNumber, trackingUrl, orderId],
  );

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
}

export async function editProduct(productId: number, formData: FormData) {
  const db = await openDb();
  const name = formData.get("name") as string;
  const price = Math.round(parseFloat(formData.get("price") as string) * 100);
  const categoryId = formData.get("categoryId");
  const description = formData.get("description") as string;

  if (price <= 0) {
    return { success: false, error: "Price must be greater than 0" };
  }

  // Get current product to check if image is being replaced
  const currentProduct = await db.get(
    "SELECT ImageUrl FROM Products WHERE Id = ?",
    [productId],
  );

  if (!currentProduct) {
    return { success: false, error: "Product not found" };
  }

  let imageUrl = currentProduct.ImageUrl;

  // Handle file upload if provided
  const imageFile = formData.get("imageFile") as File | null;
  if (imageFile && imageFile.size > 0) {
    const MAX_FILE_SIZE = 20 * 1024 * 1024;
    if (imageFile.size > MAX_FILE_SIZE) {
      return {
        success: false,
        error: `File size exceeds 20MB limit (${(imageFile.size / 1024 / 1024).toFixed(2)}MB)`,
      };
    }

    try {
      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const uploadsDir = join(process.cwd(), "public", "uploads");
      if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
      }

      const timestamp = Date.now();
      const ext = imageFile.name.split(".").pop() || "jpg";
      const filename = `${timestamp}-${Math.random().toString(36).substring(7)}.${ext}`;
      const filepath = join(uploadsDir, filename);

      await writeFile(filepath, buffer);
      imageUrl = `/uploads/${filename}`;
    } catch (error) {
      console.error("File upload error:", error);
      return { success: false, error: "Failed to upload image" };
    }
  } else {
    // Check if URL was provided
    const imageUrlInput = formData.get("imageUrl") as string;
    if (imageUrlInput?.trim()) {
      imageUrl = imageUrlInput;
    }
  }

  await db.run(
    "UPDATE Products SET Name = ?, Price = ?, ImageUrl = ?, CategoryId = ?, Description = ? WHERE Id = ?",
    [
      name,
      price,
      imageUrl,
      categoryId === "" ? null : categoryId,
      description,
      productId,
    ],
  );

  revalidatePath("/admin/products");
  revalidatePath("/products");
  return { success: true };
}

export async function deleteProduct(productId: number) {
  const db = await openDb();

  try {
    // Check if product is in any orders
    const orderItem = await db.get(
      "SELECT COUNT(*) as count FROM OrderItems WHERE ProductId = ?",
      [productId],
    );

    if (orderItem && orderItem.count > 0) {
      return {
        success: false,
        error: `Cannot delete this product. It appears in ${orderItem.count} order(s). Products with order history cannot be deleted.`,
      };
    }

    await db.run("DELETE FROM Products WHERE Id = ?", [productId]);

    revalidatePath("/admin/products");
    revalidatePath("/products");
    return { success: true };
  } catch (error) {
    console.error("Delete product error:", error);
    return { success: false, error: "Failed to delete product" };
  }
}
