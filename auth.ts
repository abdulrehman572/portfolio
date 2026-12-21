import NextAuth, { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async signIn({ user, account, profile }) {
      const ownerEmail = process.env.PORTFOLIO_OWNER?.trim().toLowerCase();
      return (
        account?.provider === "google" &&
        profile !== undefined &&
        "email_verified" in profile &&
        profile.email_verified === true &&
        Boolean(ownerEmail) &&
        user.email?.trim().toLowerCase() === ownerEmail
      );
    },
    async session({ session, token }) {
      if (session.user) session.user.id = token.sub ?? "";
      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
