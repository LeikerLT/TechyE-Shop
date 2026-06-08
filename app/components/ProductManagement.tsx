"use client";

import { useState } from "react";
import { deleteProduct, editProduct } from "@/app/actions/admin";

interface Product {
  Id: number;
  Name: string;
  Price: number;
  ImageUrl: string;
  CategoryId: number | null;
  CategoryName: string | null;
  Description: string;
}

export default function ProductManagement({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: any[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imageMode, setImageMode] = useState<"url" | "upload">("url");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleDeleteProduct = async (productId: number) => {
    if (!confirm("Are you sure you want to delete this product?")) {
      return;
    }

    setLoading(true);
    const result = await deleteProduct(productId);
    setLoading(false);

    if (result.success) {
      setProducts(products.filter((p) => p.Id !== productId));
      alert("Product deleted successfully");
    } else {
      alert(result.error || "Failed to delete product");
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct({ ...product });
    setImageMode("url");
    setImageFile(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setImageMode("url");
    setImageFile(null);
  };

  const handleSaveEdit = async () => {
    if (!editingProduct) return;

    if (!editingProduct.Name || !editingProduct.Price) {
      alert("Name and Price are required");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("name", editingProduct.Name);
    formData.append("price", (editingProduct.Price / 100).toString());
    formData.append("categoryId", editingProduct.CategoryId?.toString() || "");
    formData.append("description", editingProduct.Description);

    if (imageMode === "upload" && imageFile) {
      formData.append("imageFile", imageFile);
    } else {
      formData.append("imageUrl", editingProduct.ImageUrl);
    }

    const result = await editProduct(editingProduct.Id, formData);
    setLoading(false);

    if (result.success) {
      setProducts(
        products.map((p) => (p.Id === editingProduct.Id ? editingProduct : p)),
      );
      handleCloseModal();
      alert("Product updated successfully");
    } else {
      alert(result.error || "Failed to update product");
    }
  };

  return (
    <>
      <div className="bg-white/5 border-1 border-white/10 rounded-2xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/10 text-tiny uppercase font-bold text-default-400">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr
                key={p.Id}
                className="border-t border-white/5 hover:bg-white/5 transition-colors"
              >
                <td className="p-4 font-medium">{p.Name}</td>
                <td className="p-4 text-default-400">
                  {p.CategoryName || "Uncategorized"}
                </td>
                <td className="p-4 text-blue-400 font-mono">
                  {(p.Price / 100).toFixed(2)}€
                </td>
                <td className="p-4 text-right flex gap-2 justify-end">
                  <button
                    onClick={() => handleEditProduct(p)}
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded-lg text-xs font-semibold transition disabled:opacity-50"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(p.Id)}
                    disabled={loading}
                    className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded-lg text-xs font-semibold transition disabled:opacity-50"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-black border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-black border-b border-white/10 p-6 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Edit Product</h2>
              <button
                onClick={handleCloseModal}
                disabled={loading}
                className="text-white/60 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            {editingProduct && (
              <div className="p-6 flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-tiny uppercase font-bold text-default-400">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={editingProduct.Name}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        Name: e.target.value,
                      })
                    }
                    className="bg-white/5 border-1 border-white/10 p-3 rounded-xl text-white outline-none"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-tiny uppercase font-bold text-default-400">
                    Description
                  </label>
                  <textarea
                    value={editingProduct.Description}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        Description: e.target.value,
                      })
                    }
                    rows={3}
                    className="bg-white/5 border-1 border-white/10 p-3 rounded-xl text-white outline-none resize-none"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-tiny uppercase font-bold text-default-400">
                    Price (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={(editingProduct.Price / 100).toFixed(2)}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        Price: Math.round(parseFloat(e.target.value) * 100),
                      })
                    }
                    className="bg-white/5 border-1 border-white/10 p-3 rounded-xl text-white outline-none"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-tiny uppercase font-bold text-default-400">
                    Category
                  </label>
                  <select
                    value={editingProduct.CategoryId || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        CategoryId: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                    className="bg-white/5 border-1 border-white/10 p-3 rounded-xl text-white outline-none"
                  >
                    <option value="" className="bg-black">
                      Uncategorized
                    </option>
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
                        onChange={(e) => {
                          setImageMode(e.target.value as "url" | "upload");
                          setImageFile(null);
                        }}
                        className="w-4 h-4"
                      />
                      Image URL
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-white">
                      <input
                        type="radio"
                        value="upload"
                        checked={imageMode === "upload"}
                        onChange={(e) => {
                          setImageMode(e.target.value as "url" | "upload");
                        }}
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
                        type="url"
                        value={editingProduct.ImageUrl}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            ImageUrl: e.target.value,
                          })
                        }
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
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file && file.size > 20 * 1024 * 1024) {
                            alert("File size must be less than 20MB");
                            e.target.value = "";
                            setImageFile(null);
                          } else {
                            setImageFile(file || null);
                          }
                        }}
                        className="bg-white/5 border-1 border-white/10 p-3 rounded-xl text-white outline-none file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white file:cursor-pointer file:hover:bg-blue-500"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="sticky bottom-0 bg-black border-t border-white/10 p-6 flex gap-3 justify-end">
              <button
                onClick={handleCloseModal}
                disabled={loading}
                className="bg-gray-600 hover:bg-gray-500 text-white px-6 py-2 rounded-lg font-semibold transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-semibold transition disabled:opacity-50"
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
