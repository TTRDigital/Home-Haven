import Link from "next/link";
import { Fragment } from "react";

/**
 * Plain text from settings, forms and headings, with two marks: [words](/address) is a link and
 * [words] is a placeholder that Home Haven still has to fill, shown so it cannot be missed.
 */
const TOKEN = /\[([^\][]+)\]\(([^)\s]+)\)|\[([^\][]+)\]/g;

export function Inline({ text }: { text?: string }) {
  if (!text) return null;
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    out.push(text.slice(last, m.index));
    if (m[2]) out.push(/^(tel|mailto):|^https?:/.test(m[2]) ? <a href={m[2]}>{m[1]}</a> : <Link href={m[2]}>{m[1]}</Link>);
    else out.push(<Todo>{`[${m[3]}]`}</Todo>);
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return <>{out.map((x, i) => <Fragment key={i}>{x}</Fragment>)}</>;
}

/** Something Home Haven still has to give or confirm. */
export function Todo({ children }: { children: React.ReactNode }) {
  return <mark className="todo" title="To fill in or confirm before launch">{children}</mark>;
}
