import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth/edge-config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/lessons/:path*",
    "/notes/:path*",
    "/calculators/:path*",
  ],
};
