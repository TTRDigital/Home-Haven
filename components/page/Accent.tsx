/** The last word of a heading (or its second sentence) is set in italic: the look's one flourish. */
export function Accent({ text }: { text: string }) {
  const t = text.trim();
  const two = t.match(/^(.+?[.!?])\s+(.+)$/);
  if (two) return <>{two[1]} <em>{two[2]}</em></>;
  const cut = t.lastIndexOf(" ");
  if (cut < 0) return <>{t}</>;
  return <>{t.slice(0, cut)} <em>{t.slice(cut + 1)}</em></>;
}
