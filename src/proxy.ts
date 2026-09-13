import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth/edge-config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/grade/:path*",
    "/subjects/:path*",
    "/lessons/:path*",
    "/quizzes/:path*",
    "/notes/:path*",
    "/calculators/:path*",
  ],
};
