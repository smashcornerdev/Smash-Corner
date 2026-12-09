/* Create a Clerk login for every email on the Supabase admin list that doesn't have one yet (spec §7 Access).
   npm run clerk:admins
   Admins never sign up: they sign in at /admin/sign-in with their email and a 6-digit code sent to it. Use this after
   switching to a new Clerk app or instance; day to day, super-admins add admins on Admin → Admin Accounts instead. */
import { createClerkClient } from "@clerk/backend";
import { db } from "@/lib/supabase";

(async () => {
  const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
  const { data: admins, error } = await db().from("admins").select("email, name, role");
  if (error) throw new Error(error.message);
  for (const a of admins as { email: string; name: string; role: string }[]) {
    const users = await clerk.users.getUserList({ emailAddress: [a.email] });
    if (users.data.length) { console.log(`${a.email}: already has a login`); continue; }
    const [first, ...rest] = a.name.trim().split(/\s+/);
    await clerk.users.createUser({ emailAddress: [a.email], firstName: first || undefined, lastName: rest.join(" ") || undefined, skipPasswordRequirement: true });
    console.log(`${a.email}: login created (${a.role}) → sign in at /admin/sign-in with a code sent to this email`);
  }
})().catch((e) => { console.error(e?.errors?.[0]?.longMessage ?? e?.message ?? e); process.exit(1); });
