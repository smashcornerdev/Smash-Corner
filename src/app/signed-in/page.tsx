import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

/** a local path to go back to: only the path part of `next` is kept, so this can never send anyone to another site */
function localPath(next: string | undefined): string | null {
  if (!next) return null;
  try {
    const u = new URL(next, "http://local");
    if (u.pathname.startsWith("/sign-in") || u.pathname.startsWith("/sign-up") || u.pathname === "/signed-in") return null;
    return u.pathname + u.search + u.hash;
  } catch {
    return null;
  }
}

/* Where every website sign-in (and sign-up) lands (spec §21.1, v7.20): admins go to the console, whichever sign-in page they used;
   everyone else goes back to the page they came from, or to My account. Renders nothing. */
export default async function SignedIn({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getAdmin()) redirect("/admin");
  redirect(localPath((await searchParams).next) ?? "/account");
}
