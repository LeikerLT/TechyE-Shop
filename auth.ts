// auth.ts
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { openDb } from "@/lib/db";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const db = await openDb();

        const user = await db.get("SELECT * FROM Users WHERE Email = ?", [
          credentials.email,
        ]);

        if (!user) return null;

        const passwordMatch = await bcrypt.compare(
          credentials.password as string,
          user.Password,
        );

        if (passwordMatch) {
          return {
            id: user.Id,
            name: user.Name,
            email: user.Email,
            creationDate: user.CreationDate,
            userRole: user.UserRole,
          };
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userRole = (user as any).userRole;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as any).userRole = token.userRole as string;
      }
      return session;
    },
  },

  pages: { signIn: "/login" },
});
