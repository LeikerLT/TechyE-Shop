"use client";

import { Card, CardHeader, CardBody, Button, Link } from "@nextui-org/react";

export default function AdminHubUI() {
  const tools = [
    {
      title: "Manage Products",
      desc: "Add, edit, or delete store items.",
      link: "/admin/products",
      color: "primary",
    },
    {
      title: "Categories",
      desc: "Add or edit product categories.",
      link: "/admin/categories",
      color: "secondary",
    },
    {
      title: "Order History",
      desc: "Manage all orders.",
      link: "/admin/orders",
      color: "success",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto p-8 text-white">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tools.map((tool) => (
          <Card
            key={tool.title}
            className="bg-white/5 border-1 border-white/10 p-4"
          >
            <CardHeader className="font-bold text-xl">{tool.title}</CardHeader>
            <CardBody className="gap-4">
              <p className="text-default-400 text-sm">{tool.desc}</p>
              <Button
                as={Link}
                href={tool.link}
                color={tool.color as any}
                variant="flat"
                className="font-bold"
              >
                Open Manager
              </Button>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}
