import type { ReactNode } from "react";
import { ST_LABEL } from "@/lib/types";
import SectionReveal from "@/components/site/SectionReveal";

/* Top of every public page except Home; also brings the page motion (entrance + scroll reveals, spec §4) */
/** `notHeading`: the title looks the same but isn't an h1, for pages where something else holds the page's one h1
 *  (sign in / sign up: Clerk's card title is the h1 and changes with each step) */
export function PageTop({ eyebrow, title, lead, notHeading }: { eyebrow: string; title: ReactNode; lead?: ReactNode; notHeading?: boolean }) {
  const t = <span className="ln">{title}</span>;
  return (
    <section className="wrap page-top">
      <SectionReveal intro />
      <p className="eyebrow">{eyebrow}</p>
      {notHeading ? <p className="h1" style={{ marginTop: 10 }}>{t}</p> : <h1 style={{ marginTop: 10 }}>{t}</h1>}
      {lead ? <p className="lead">{lead}</p> : null}
    </section>
  );
}

export function SecHead({ eyebrow, title, lead, action, id, style }: { eyebrow: string; title: string; lead?: ReactNode; action?: ReactNode; id?: string; style?: React.CSSProperties }) {
  return (
    <div className="sec-head" id={id} style={style}>
      <div className="stack">
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        {lead ? <p className="lead">{lead}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** status sticker (spec §14 Admin Console Status Colors) */
export function Pill({ s, label }: { s: string; label?: string }) {
  return <span className={"pill " + s}>{label ?? ST_LABEL[s] ?? s}</span>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}
