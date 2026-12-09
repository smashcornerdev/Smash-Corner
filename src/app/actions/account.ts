"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCustomer } from "@/lib/customer";
import { db } from "@/lib/supabase";
import { validPhone } from "@/lib/format";

export type ProfileResult = { ok: boolean; error?: string };

const profile = z.object({
  name: z.string().trim().min(1, "Enter your full name.").max(120),
  phone: z.string().trim().refine(validPhone, "Enter a valid mobile number, e.g. 0917 123 4567."),
});

/* My account → Edit profile (spec §21.1): the name and number used to fill in bookings. The email is Clerk's (verified). */
export async function updateProfileAction(input: z.input<typeof profile>): Promise<ProfileResult> {
  const c = await getCustomer();
  if (!c) return { ok: false, error: "Please sign in again." };
  const p = profile.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? "Check your details." };
  const r = await db().from("customers").update({ name: p.data.name, phone: p.data.phone, updated_at: new Date().toISOString() }).eq("user_id", c.user_id);
  if (r.error) return { ok: false, error: "Something went wrong. Please try again." };
  revalidatePath("/account");
  return { ok: true };
}
