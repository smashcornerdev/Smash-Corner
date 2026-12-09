import Link from "next/link";
import { progressLine, type Loyalty } from "@/lib/loyaltyText";

/* My account → Loyalty rewards (spec §21.3): completed bookings, rewards ready to use, and progress to each reward. */
export default function LoyaltyCard({ l }: { l: Loyalty }) {
  if (!l.rewards.length) return null;
  const ready = l.rewards.filter((r) => r.available > 0);
  const line = progressLine(l);
  return (
    <div className="stack" style={{ gap: 10 }}>
      <h2 style={{ fontSize: "1.25rem" }}>Loyalty rewards</h2>
      <p className="muted" style={{ margin: 0 }}><b style={{ color: "var(--fg)" }} className="tabnum">{l.completed}</b> completed court booking{l.completed === 1 ? "" : "s"}. Bookings count once they are approved and played, when booked while signed in.</p>
      {ready.length ? (
        <div className="banner lime" style={{ fontSize: ".9rem" }}>
          <b>Ready to use:</b> {ready.map((r, i) => <span key={r.id}>{i ? ", " : ""}{r.text}{r.available > 1 ? ` (×${r.available})` : ""}</span>)}. Choose it when you send your next <Link href="/book">court booking</Link> request.
        </div>
      ) : null}
      <div className="tbl-wrap">
        <table className="tbl">
          <thead><tr><th>Reward</th><th>Earned</th><th className="num">Available</th><th>Progress</th></tr></thead>
          <tbody>{l.rewards.map((r) => (
            <tr key={r.id}>
              <td><b>{r.text}</b>{r.label ? <><br /><small className="muted">{r.label}</small></> : null}</td>
              <td><small>{r.repeats ? "Every" : "After"} {r.needed} booking{r.needed === 1 ? "" : "s"}</small></td>
              <td className="num tabnum">{r.available}</td>
              <td><small>{r.toNext == null ? (r.used ? "Used" : "Earned") : `${r.toNext} more to go`}</small></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      {line && !ready.length ? <small className="muted">{line}</small> : null}
    </div>
  );
}
