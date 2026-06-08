"use client";
import CategoryForm from "./CategoryForm";
import { Card, CardBody } from "@nextui-org/react";
import { deleteCategory, editCategory } from "@/app/actions/categories";
import { useState } from "react";

export default function CategoriesPageComponent({
  initialCategories,
}: {
  initialCategories: any[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleDelete = async (categoryId: number) => {
    if (
      !confirm(
        "Are you sure you want to delete this category? Products will remain but won't be assigned to any category.",
      )
    ) {
      return;
    }

    setLoading(true);
    const result = await deleteCategory(categoryId);
    setLoading(false);

    if (result.success) {
      setCategories(categories.filter((c) => c.Id !== categoryId));
      alert("Category deleted successfully");
    } else {
      alert("Failed to delete category");
    }
  };

  const handleEditStart = (category: any) => {
    setEditingId(category.Id);
    setEditingName(category.Name);
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditingName("");
  };

  const handleEditSave = async (categoryId: number) => {
    if (!editingName.trim()) {
      alert("Category name cannot be empty");
      return;
    }

    setLoading(true);
    const result = await editCategory(categoryId, editingName);
    setLoading(false);

    if (result.success) {
      setCategories(
        categories.map((c) =>
          c.Id === categoryId ? { ...c, Name: editingName } : c,
        ),
      );
      setEditingId(null);
      setEditingName("");
      alert("Category updated successfully");
    } else {
      alert(result.error || "Failed to update category");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 text-white">
      <h1 className="text-3xl font-bold mb-8">Manage Categories</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <CategoryForm />

        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">Existing Categories</h2>
          {categories.map((cat) => (
            <Card key={cat.Id} className="bg-white/5 border-1 border-white/10">
              <CardBody className="flex flex-row justify-between items-center gap-2">
                {editingId === cat.Id ? (
                  <div className="flex gap-2 w-full">
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="flex-1 bg-white/10 border border-white/20 p-2 rounded-lg text-white outline-none text-sm"
                      disabled={loading}
                    />
                    <button
                      onClick={() => handleEditSave(cat.Id)}
                      disabled={loading}
                      className="bg-green-600 hover:bg-green-500 text-white px-3 py-2 rounded-lg text-sm font-semibold transition disabled:opacity-50"
                    >
                      Save
                    </button>
                    <button
                      onClick={handleEditCancel}
                      disabled={loading}
                      className="bg-gray-600 hover:bg-gray-500 text-white px-3 py-2 rounded-lg text-sm font-semibold transition disabled:opacity-50"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="font-medium">{cat.Name}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditStart(cat)}
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded-lg text-xs font-semibold transition disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(cat.Id)}
                        disabled={loading}
                        className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded-lg text-xs font-semibold transition disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
