import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/ui/themes";
import type { ComponentProps } from "react";
import { Barlow_Condensed, Fredoka, Lexend_Deca, Unbounded } from "next/font/google";
import SplashScreen from "@/components/SplashScreen";
import BorderTrace from "@/components/site/BorderTrace";
import ParallaxBackground from "@/components/ParallaxBackground";
import { SITE } from "@/lib/config";
import "./globals.css";

const lexend = Lexend_Deca({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-lexend", display: "swap" });
const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700", "800"], style: ["normal", "italic"], variable: "--font-barlow", display: "swap" });
// soft rounded face for the section + page intro court blocks (v6.99)
const fredoka = Fredoka({ subsets: ["latin"], weight: ["400"], variable: "--font-fredoka", display: "swap" });
// stand-in for Monument Extended until its licensed font files are added (spec §14)
const unbounded = Unbounded({ subsets: ["latin"], weight: ["400", "700", "800", "900"], variable: "--font-unbounded", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Smash Corner · Tennis & Pickleball Courts in Quezon City", template: "%s · Smash Corner" },
  description: "Book tennis and pickleball courts in Quezon City. Open daily 7 AM – 10 PM. Rent equipment, join classes and events.",
  openGraph: { type: "website", siteName: "Smash Corner", locale: "en_PH" },
  twitter: { card: "summary_large_image" },
};
/* Clerk's own text says "Sign in to <Clerk application name>", and that name is "Smash Corner Admin" from Phase 1. Customers sign
   in with the same forms (spec §21.1), so every line that shows the app name says "Smash Corner" instead. */
const CLERK_TEXT = {
  signIn: {
    start: { title: "Sign in to Smash Corner", titleCombined: "Continue to Smash Corner" },
    emailCode: { subtitle: "to continue to Smash Corner" },
    emailLink: { subtitle: "to continue to Smash Corner" },
    phoneCode: { subtitle: "to continue to Smash Corner" },
  },
  signUp: {
    emailLink: { subtitle: "to continue to Smash Corner" },
  },
} satisfies ComponentProps<typeof ClerkProvider>["localization"];
const CLERK_LOOK = { baseTheme: dark, variables: { colorPrimary: "#bdf86c", colorText: "#f5f5f5", colorBackground: "#121212" } };

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${lexend.variable} ${barlow.variable} ${unbounded.variable} ${fredoka.variable}`}>
      <body>
        {/* Clerk: admin sign-in (spec §7 Access) and, from Phase 2, customer accounts (spec §21.1). One provider for the whole app,
            since the site header (also on the 404 page) shows the account button; the admin pages pass their own sign-in URLs. */}
        <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up" afterSignOutUrl="/" appearance={CLERK_LOOK} localization={CLERK_TEXT}>
          {/* site-wide parallax court photo behind everything (spec §4, v6.28) */}
          <ParallaxBackground />
          {/* plays on every load / refresh, skippable (spec §4) */}
          <SplashScreen />
          {children}
          <BorderTrace />
        </ClerkProvider>
      </body>
    </html>
  );
}
