import "server-only";
import { cache } from "react";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db, must } from "./supabase";

/* Customer accounts (spec §21.1). Sign-in, sign-up and email verification are Clerk's; a customer counts as signed in
   only with a verified primary email, so bookings made as a guest with that email can safely be shown in their account. */
export type Customer = { user_id: string; email: string; name: string; phone: string; created_at: string };

/** the signed-in customer, or null. Their `customers` row is created on first use and its email kept in sync with Clerk. */
export const getCustomer = cache(async (): Promise<Customer | null> => {
  const { userId } = await auth();
  if (!userId) return null;
  const user = await currentUser();
  if (!user) return null;
  const primary = user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId);
  if (!primary || primary.verification?.status !== "verified") return null;
  const email = primary.emailAddress.toLowerCase();
  const row = (await db().from("customers").select("user_id, email, name, phone, created_at").eq("user_id", user.id).maybeSingle()).data as Customer | null;
  if (row) {
    if (row.email !== email) must(await db().from("customers").update({ email, updated_at: new Date().toISOString() }).eq("user_id", user.id));
    return { ...row, email };
  }
  const fresh: Customer = {
    user_id: user.id, email,
    name: [user.firstName, user.lastName].filter(Boolean).join(" ").trim(),
    phone: user.primaryPhoneNumber?.phoneNumber ?? "",
    created_at: new Date(user.createdAt).toISOString(),
  };
  must(await db().from("customers").upsert(fresh, { onConflict: "user_id", ignoreDuplicates: true }));
  return fresh;
});

/** signed-in customer's id, used to link a booking to the account (also makes sure their `customers` row exists) */
export async function customerId(): Promise<string | null> {
  return (await getCustomer())?.user_id ?? null;
}
