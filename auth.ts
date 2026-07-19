import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Facebook from "next-auth/providers/facebook";
import Apple from "next-auth/providers/apple";
import { SupabaseAdapter } from "@auth/supabase-adapter";
import { createClient } from "@supabase/supabase-js";

/**
 * Real OAuth authentication — Google, Facebook, and Apple.
 * Sessions and accounts are persisted in Postgres via Supabase
 * (see supabase/schema.sql for the `next_auth` schema the adapter
 * manages, created automatically by the Supabase Auth.js adapter
 * migration: https://authjs.dev/getting-started/adapters/supabase).
 *
 * Every provider below requires real credentials in `.env.local` —
 * there is no mock/dev fallback. If a provider's env vars are
 * missing, Auth.js will throw at startup rather than silently
 * pretending to authenticate someone.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: SupabaseAdapter({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    secret: process.env.SUPABASE_SERVICE_ROLE_KEY!,
  }),
  session: { strategy: "database" },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    Facebook({
      clientId: process.env.FACEBOOK_CLIENT_ID!,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    Apple({
      clientId: process.env.APPLE_CLIENT_ID!,
      // Apple requires a signed JWT (not a static secret) as the
      // client secret. Generate it with `npm run generate:apple-secret`
      // (valid up to 6 months) and place the output here.
      clientSecret: process.env.APPLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;

        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.SUPABASE_SERVICE_ROLE_KEY!,
          { auth: { persistSession: false } }
        );
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        session.user.role = profile?.role ?? "customer";
      }
      return session;
    },
  },
  trustHost: true,
});
