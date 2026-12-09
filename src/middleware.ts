import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const CART_COOKIE = "sc_cart";
const isAdminRoute = createRouteMatcher(["/admin(.*)", "/api/admin(.*)"]);
// the only open admin page. There is no admin sign-up: super-admins add admins (Admin → Admin Accounts), which creates their login
const isAdminSignIn = createRouteMatcher(["/admin/sign-in(.*)"]);
const isAccount = createRouteMatcher(["/account(.*)"]);

/* Clerk runs on every route: admins sign in to the console (spec §7 Access) and, from Phase 2, customers can sign in
   to the site (spec §21.1). Being signed in never gives admin access by itself: the admin list is checked on every
   admin request in src/lib/auth.ts. Anyone can create an account, but only a customer one (/sign-up on the website);
   admin logins are only made by super-admins. Booking as a guest needs no sign-in. */
export default clerkMiddleware(async (auth, req) => {
  if (isAdminRoute(req)) {
    if (!isAdminSignIn(req)) await auth.protect({ unauthenticatedUrl: new URL("/admin/sign-in", req.url).toString() });
    return;
  }
  if (isAccount(req)) {
    const { userId, redirectToSignIn } = await auth();
    if (!userId) return redirectToSignIn({ returnBackUrl: req.url });
  }
  // everyone on the site gets an anonymous cart cookie (cart holds belong to it), signed in or not
  const res = NextResponse.next();
  if (!req.cookies.get(CART_COOKIE)) {
    res.cookies.set(CART_COOKIE, crypto.randomUUID(), {
      httpOnly: true, sameSite: "lax", secure: req.nextUrl.protocol === "https:", path: "/", maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}, { signInUrl: "/sign-in", signUpUrl: "/sign-up" });

export const config = {
  matcher: ["/((?!_next|fonts|.*\\.(?:svg|png|jpg|jpeg|webp|ico|woff2?|txt|xml)$).*)", "/(api|trpc)(.*)"],
};
