import Link from "next/link";
import { getSettings } from "@/lib/content";

/** A missing address: the menu's own links, no new wording beyond the status. */
export default async function NotFound() {
  const s = await getSettings();
  return (
    <section className="wrap section !pt-44">
      <p className="eyebrow">404</p>
      <h1 className="h1 mt-5 max-w-2xl">Page not found</h1>
      <div className="mt-10 flex flex-wrap gap-3">
        {s.footerNav.map((n) => <Link key={n.href} href={n.href} className="btn btn-ghost btn-sm">{n.label}</Link>)}
      </div>
    </section>
  );
}
