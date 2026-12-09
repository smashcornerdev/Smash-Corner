"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";

type SignUpResource = NonNullable<ReturnType<typeof useClerk>["client"]>["signUp"];

/* Sign-up "Verify your email" step (spec §21.1, v7.21). Replaces Clerk's own email-link card, which sends a new link every
   time the page loads (so a refresh sent another email). Here the link is sent once, when the step first opens; after that
   only the "Resend verification email" button sends one. The page checks every few seconds whether the link was clicked. */
const POLL_MS = 3000;

export default function VerifyEmailLink({ done }: { done: string }) {
  const clerk = useClerk();
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const sentOnce = useRef(false); // survives React's dev double-mount, so the first link is not sent twice
  const finishing = useRef(false);

  const redirectUrl = () => `${window.location.origin}/sign-up/verify`;

  const send = async (su: SignUpResource) => {
    setSending(true);
    setErr("");
    try {
      await su.prepareEmailAddressVerification({ strategy: "email_link", redirectUrl: redirectUrl() });
      return true;
    } catch (e) {
      setErr(clerkMessage(e));
      return false;
    } finally {
      setSending(false);
    }
  };

  /** the link was clicked (here or on another device): finish the sign-up and open the account */
  const finish = async (su: SignUpResource) => {
    if (finishing.current) return;
    finishing.current = true;
    if (su.status === "complete" && su.createdSessionId) {
      await clerk.setActive({ session: su.createdSessionId });
      window.location.assign(done);
    } else if (su.status === "missing_requirements") {
      router.push("/sign-up/continue");
    } else {
      finishing.current = false;
    }
  };

  useEffect(() => {
    const su = clerk.client?.signUp;
    if (!su?.status || !su.emailAddress) return router.replace("/sign-up"); // no sign-up in progress
    setEmail(su.emailAddress);
    const ver = su.verifications.emailAddress;
    if (ver.status === "verified") return void finish(su);
    // only the first visit sends a link; a refresh finds the pending one and just keeps waiting for it
    const pending = ver.strategy === "email_link" && (ver.status === "unverified" || ver.status === "expired");
    if (!pending && !sentOnce.current) {
      sentOnce.current = true;
      void send(su);
    }
    if (ver.status === "expired") setErr("This verification link has expired. Send a new one.");

    const t = setInterval(async () => {
      try {
        const fresh = await clerk.client!.signUp.reload();
        const s = fresh.verifications.emailAddress.status;
        if (s === "verified") void finish(fresh);
        else if (s === "expired") setErr("This verification link has expired. Send a new one.");
      } catch { /* network blip: try again on the next tick */ }
    }, POLL_MS);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resend = async () => {
    const su = clerk.client?.signUp;
    if (!su) return;
    setMsg("");
    if (await send(su)) setMsg("A new verification link is on its way.");
  };

  return (
    <div className="panel" style={{ width: "100%", maxWidth: 420, display: "grid", gap: 14, textAlign: "center" }}>
      <h1 style={{ margin: 0, fontSize: "1.25rem" }}>Check your email</h1>
      <p className="muted" style={{ margin: 0 }}>
        We sent a verification link to <b style={{ overflowWrap: "anywhere", color: "var(--text)" }}>{email ?? "your email"}</b>.
        Open it to finish creating your account. This page continues by itself once the link is clicked.
      </p>
      {err && <p className="err" role="alert" style={{ margin: 0 }}>{err}</p>}
      {msg && !err && <p className="muted" role="status" style={{ margin: 0, fontSize: ".88rem" }}>{msg}</p>}
      <button type="button" className="btn btn-ghost btn-sm" onClick={resend} disabled={sending} style={{ justifySelf: "center" }}>
        {sending ? "Sending…" : "Resend verification email"}
      </button>
      <small className="muted"><Link href="/sign-up">Use a different email</Link></small>
    </div>
  );
}

function clerkMessage(e: unknown) {
  const x = e as { errors?: { longMessage?: string; message?: string }[] };
  return x?.errors?.[0]?.longMessage ?? x?.errors?.[0]?.message ?? "Couldn't send the email. Please try again.";
}
