"use client";
import { useState } from "react";
import { addProduct } from "@/app/actions/admin";

export default function ProductForm({ categories }: { categories: any[] }) {
  const [loading, setLoading] = useState(false);
  const [imageMode, setImageMode] = useState<"url" | "upload">("url");

  async function handleSubmit(formData: FormData) {
    setLoading(true);

    // If using file upload, validate that a file was selected
    if (imageMode === "upload") {
      const file = formData.get("imageFile") as File;
      if (!file || file.size === 0) {
        alert("Please select an image file to upload");
        setLoading(false);
        return;
      }
      // Remove the URL field since we're using upload
      formData.delete("imageUrl");
    } else {
      // If using URL, validate that a URL was provided
      const url = formData.get("imageUrl") as string;
      if (!url?.trim()) {
        alert("Please enter an image URL");
        setLoading(false);
        return;
      }
      // Remove the file field since we're using URL
      formData.delete("imageFile");
    }

    const result = await addProduct(formData);
    setLoading(false);
    if (!result.success) {
      alert(
        result.error ||
          "Failed to add product. Please check the price and try again.",
      );
    } else {
      alert("Product added successfully!");
      // Reset form
      (document.querySelector("form") as HTMLFormElement)?.reset();
    }
  }

  return (
    <form
      action={handleSubmit}
      className="flex flex-col gap-6 bg-white/5 p-6 rounded-2xl border-1 border-white/10"
    >
      <h2 className="text-xl font-bold">Add New Product</h2>

      <div className="flex flex-col gap-2">
        <label className="text-tiny uppercase font-bold text-default-400">
          Name
        </label>
        <input
          name="name"
          className="bg-white/5 border-1 border-white/10 p-3 rounded-xl text-white outline-none"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-tiny uppercase font-bold text-default-400">
          Description
        </label>
        <textarea
          name="description"
          rows={3}
          className="bg-white/5 border-1 border-white/10 p-3 rounded-xl text-white outline-none resize-none"
          placeholder=""
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-tiny uppercase font-bold text-default-400">
          Price (€)
        </label>
        <input
          name="price"
          type="number"
          step="0.01"
          className="bg-white/5 border-1 border-white/10 p-3 rounded-xl text-white outline-none"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-tiny uppercase font-bold text-default-400">
          Category
        </label>
        <select
          name="categoryId"
          className="bg-white/5 border-1 border-white/10 p-3 rounded-xl text-white outline-none"
        >
          {categories.map((c) => (
            <option key={c.Id} value={c.Id} className="bg-black">
              {c.Name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer text-white">
            <input
              type="radio"
              value="url"
              checked={imageMode === "url"}
              onChange={(e) => setImageMode(e.target.value as "url" | "upload")}
              className="w-4 h-4"
            />
            Image URL
          </label>
          <label className="flex items-center gap-2 cursor-pointer text-white">
            <input
              type="radio"
              value="upload"
              checked={imageMode === "upload"}
              onChange={(e) => setImageMode(e.target.value as "url" | "upload")}
              className="w-4 h-4"
            />
            Upload Image
          </label>
        </div>

        {imageMode === "url" ? (
          <div className="flex flex-col gap-2">
            <label className="text-tiny uppercase font-bold text-default-400">
              Image URL
            </label>
            <input
              name="imageUrl"
              type="url"
              placeholder="https://example.com/image.jpg"
              className="bg-white/5 border-1 border-white/10 p-3 rounded-xl text-white outline-none"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <label className="text-tiny uppercase font-bold text-default-400">
              Upload Image (max 20MB)
            </label>
            <input
              name="imageFile"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file && file.size > 20 * 1024 * 1024) {
                  alert("File size must be less than 20MB");
                  e.target.value = "";
                }
              }}
              className="bg-white/5 border-1 border-white/10 p-3 rounded-xl text-white outline-none file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white file:cursor-pointer file:hover:bg-blue-500"
            />
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="bg-blue-600 p-4 rounded-xl font-bold hover:bg-blue-500 transition-all disabled:opacity-50"
      >
        {loading ? "Adding..." : "Add Product"}
      </button>
    </form>
  );
}
