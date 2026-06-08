"use client";

import Product from "./Product";
import { ProductProps } from "../types/product";
import { Select, SelectItem, Input } from "@nextui-org/react";
import { useState } from "react";

interface ProductGridProps {
  products: ProductProps[];
  categories: any[];
}

function ProductGrid({ products, categories }: ProductGridProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  if (!products || products.length === 0) return null;

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col gap-8 p-8">
      <div className="flex flex-row items-center gap-4 bg-white/5 p-2 px-4 rounded-xl border-1 border-white/10 h-12">
        <Input
          isClearable
          size="sm"
          variant="bordered"
          placeholder="Search products..."
          value={searchQuery}
          onValueChange={setSearchQuery}
          className="w-full sm:max-w-[300px]"
          classNames={{
            inputWrapper:
              "border-white/10 group-data-[focus=true]:border-blue-500",
          }}
        />
        <div className="hidden sm:block w-[1px] h-6 bg-white/10 mx-2" />
        <Select
          size="sm"
          variant="bordered"
          aria-label="Filter by Category"
          placeholder="Category"
          className="w-full sm:max-w-[200px]"
          selectedKeys={[selectedCategory]}
          onSelectionChange={(keys) => {
            const val = Array.from(keys)[0] as string;
            setSelectedCategory(val || "all");
          }}
          popoverProps={{
            classNames: {
              base: "before:bg-default-200",
              content:
                "p-0 border-small border-divider bg-[#18181b] text-white",
            },
          }}
          classNames={{
            trigger:
              "h-8 min-h-8 border-white/10 bg-transparent hover:bg-white/5",
            value: "text-small text-default-400 font-medium",
            selectorIcon:
              "absolute right-2 top-1/2 -translate-y-1/2 text-default-400",
          }}
        >
          {[
            <SelectItem
              key="all"
              textValue="All Categories"
              className="text-white"
            >
              All Categories
            </SelectItem>,
            ...(categories || []).map((cat) => (
              <SelectItem
                key={cat.Name}
                textValue={cat.Name}
                className="text-white"
              >
                {cat.Name}
              </SelectItem>
            )),
          ]}
        </Select>
      </div>

      <div className="w-full grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-6">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <Product key={product.id} {...product} />
          ))
        ) : (
          <p className="text-default-400 py-10 text-center col-span-full">
            No products found.
          </p>
        )}
      </div>
    </div>
  );
}

export default ProductGrid;
