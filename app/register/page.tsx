"use client";

import { registerUser } from "../actions/register";
import { Card, CardHeader, CardBody } from "@nextui-org/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    const result = await registerUser(formData);

    if (result?.error) {
      alert(result.error);
      setLoading(false);
    } else {
      router.push("/login");
    }
  }

  return (
    <div className="flex h-screen items-center justify-center p-6">
      <Card className="w-full max-w-[400px] p-4">
        <CardHeader className="flex flex-col gap-1 items-start">
          <h1 className="text-2xl font-bold">Create an Account</h1>
          <p className="text-default-500 text-small">
            Join us to start shopping!
          </p>
        </CardHeader>
        <CardBody>
          <form action={handleSubmit} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-tiny uppercase font-bold text-default-400">
                Full Name
              </label>
              <input
                name="name"
                placeholder="John Doe"
                className="w-full bg-white/5 border-1 border-white/20 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none transition-all"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-tiny uppercase font-bold text-default-400">
                Email Address
              </label>
              <input
                name="email"
                type="email"
                placeholder="mail@example.com"
                className="w-full bg-white/5 border-1 border-white/20 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none transition-all"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-tiny uppercase font-bold text-default-400">
                Password
              </label>
              <input
                name="password"
                type="password"
                placeholder="••••••••"
                className="w-full bg-white/5 border-1 border-white/20 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none transition-all"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl mt-4 transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? "Creating Account..." : "Register"}
            </button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
