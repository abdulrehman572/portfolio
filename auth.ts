import NextAuth, { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { scryptSync, timingSafeEqual } from "node:crypto";

const ownerEmail = (
  process.env.PORTFOLIO_OWNER ?? ""
).trim().toLowerCase();

export const authOptions: NextAuthOptions = {
  providers: [
    // Google Login
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),

    // Email and Password Login
    CredentialsProvider({
      name: "Email and Password",

      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "Enter your email",
        },
        password: {
          label: "Password",
          type: "password",
          placeholder: "Enter your password",
        },
      },

      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;
        const stored = process.env.ADMIN_PASSWORD_HASH;

        if (
          !ownerEmail ||
          !email ||
          !password ||
          !stored ||
          email !== ownerEmail
        ) {
          return null;
        }

        const [salt, hash] = stored.split(":");

        if (!salt || !hash) return null;

        const expected = Buffer.from(hash, "hex");
        const actual = scryptSync(password, salt, 64);

        if (
          expected.length !== actual.length ||
          !timingSafeEqual(expected, actual)
        ) {
          return null;
        }

        return {
          id: "portfolio-owner",
          name: "Abdul Rehman",
          email: ownerEmail,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET,

  callbacks: {
    async signIn({ user, account, profile }) {
      const email = user.email?.trim().toLowerCase();

      if (!ownerEmail || email !== ownerEmail) {
        return false;
      }

      if (account?.provider === "google") {
        return (
          profile !== undefined &&
          "email_verified" in profile &&
          profile.email_verified === true
        );
      }

      if (account?.provider === "credentials") {
        return true;
      }

      return false;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
      }

      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
