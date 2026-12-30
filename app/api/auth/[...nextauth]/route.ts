import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

// NextAuth answers every address under /api/auth, e.g. the one Google sends
// the user back to after login.
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
