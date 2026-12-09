import "server-only";
import { clerkClient } from "@clerk/nextjs/server";

/* Admin logins (spec §7 Access): a super-admin adds an admin by email and the site creates their Clerk login, so admins never
   sign up. Clerk marks an email added this way as verified; with no password set, the admin signs in with a 6-digit code
   sent to that email (Clerk's email-code sign-in must be on). Console access itself is still the admin list. */

/** emails (lowercase) that already have a Clerk login */
export async function loginsFor(emails: string[]): Promise<Set<string>> {
  const out = new Set<string>();
  if (!emails.length) return out;
  const clerk = await clerkClient();
  for (let i = 0; i < emails.length; i += 100) {
    const { data } = await clerk.users.getUserList({ emailAddress: emails.slice(i, i + 100), limit: 100 });
    for (const u of data) for (const e of u.emailAddresses) out.add(e.emailAddress.toLowerCase());
  }
  return out;
}

/** create a Clerk login for this email unless one exists. Returns true when one was created. */
export async function ensureLogin(email: string, name: string): Promise<boolean> {
  if ((await loginsFor([email])).has(email)) return false;
  const [first, ...rest] = name.trim().split(/\s+/);
  const clerk = await clerkClient();
  await clerk.users.createUser({
    emailAddress: [email],
    firstName: first || undefined,
    lastName: rest.join(" ") || undefined,
    skipPasswordRequirement: true,
  });
  return true;
}
