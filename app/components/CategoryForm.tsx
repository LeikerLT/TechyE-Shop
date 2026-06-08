"use client";
import { addCategory } from "@/app/actions/categories";
import { useRef } from "react";

export default function CategoryForm() {
  const formRef = useRef<HTMLFormElement>(null);

  async function action(formData: FormData) {
    const result = await addCategory(formData);
    if (result.success) {
      formRef.current?.reset();
    }
  }

  return (
    <form
      ref={formRef}
      action={action}
      className="flex flex-col gap-6 bg-white/5 p-6 rounded-2xl border-1 border-white/10 h-fit"
    >
      <h2 className="text-xl font-bold">New Category</h2>
      <div className="flex flex-col gap-2">
        <label className="text-tiny uppercase font-bold text-default-400">
          Category Name
        </label>
        <input
          name="name"
          placeholder="e.g. Electronics"
          className="bg-white/5 border-1 border-white/10 p-3 rounded-xl text-white outline-none"
          required
        />
      </div>
      <button
        type="submit"
        className="bg-purple-600 p-4 rounded-xl font-bold hover:bg-purple-500 transition-all"
      >
        Add Category
      </button>
    </form>
  );
}
