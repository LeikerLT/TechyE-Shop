"use client";
import { useSession, signOut } from "next-auth/react";
import { useCart } from "@/context/CartContext";

export default function PageHeader() {
  const { data: session, status } = useSession();
  const user = session?.user as any;
  const { cart } = useCart();
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  const isAdmin = user?.userRole === "Admin";
  return (
    <header className="bg-blue-600 text-white p-4">
      <h1 className="text-xl font-bold">Techy-Eshop</h1>
      <nav>
        {session ? (
          <>
            <p className="mr-4">Hello, {session.user?.name}!</p>
            <button onClick={() => signOut()} className="mr-4">
              Logout
            </button>
            {isAdmin && (
              <a href="/admin" className="mr-4">
                Admin Panel
              </a>
            )}
          </>
        ) : (
          <>
            <a href="/register" className="mr-4">
              Register
            </a>
            <a href="/login" className="mr-4">
              Login
            </a>
          </>
        )}
        <a href="/" className="mr-4">
          Home
        </a>
        <a href="/products" className="mr-4">
          Products
        </a>

        {session ? (
          <>
            <a href="/orders" className="mr-4">
              Orders
            </a>

            <a href="/cart" className="mr-4">
              Cart ({totalItems}){" "}
            </a>
          </>
        ) : (
          <></>
        )}
      </nav>
    </header>
  );
}
