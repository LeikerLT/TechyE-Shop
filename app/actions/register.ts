"use server";

import { openDb } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function registerUser(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) return { error: "Incomplete form" };

  if (password.length < Number(process.env.PASSWORD_LENGTH_MIN || 4)) { // Length at 4 because more convenient for testing.
    return { error: "Password must be at least 4 characters long" };
  }

  if (!isValidEmail(email)) {
    return { error: "Invalid email format" };
  }

  if (password.length > 255) {
    return { error: "Password must be less than 256 characters long" };
  }

  if (name.length > 255) {
    return { error: "Name must be less than 256 characters long" };
  }
  const db = await openDb();

  const existingUser = await db.get("SELECT * FROM Users WHERE Email = ?", [
    email,
  ]);
  if (existingUser) return { error: "User already exists!" };

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    await db.run(
      "INSERT INTO Users (Name, Email, Password, CreationDate) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, Date.now()],
    );
    return { success: true };
  } catch (e) {
    return { error: "Database error" };
  }
}

function isValidEmail(email: string): boolean {
 
  // Check length constraints
  if (!email || email.length > 254) {
    return false;
  }

  // Regex pattern for email validation
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  return emailRegex.test(email);
}