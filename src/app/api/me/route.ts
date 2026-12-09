import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customer";

/* signed-in customer's details for pre-filling booking forms (spec §21.1); { signedIn: false } for guests */
export async function GET() {
  try {
    const c = await getCustomer();
    const body = c ? { signedIn: true, name: c.name, email: c.email, phone: c.phone } : { signedIn: false };
    return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ signedIn: false }, { headers: { "Cache-Control": "no-store" } });
  }
}
