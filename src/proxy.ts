import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth/edge-config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/courses/:path*",
    "/practice/:path*",
    "/exam-center/:path*",
    "/progress/:path*",
    "/settings/:path*",
    "/lessons/:path*",
    "/notes/:path*",
    "/calculators/:path*",
  ],
};
