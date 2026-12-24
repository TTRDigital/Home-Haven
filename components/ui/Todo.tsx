import { hasPlaceholder } from "@/lib/site";

/** Words Home Haven still has to give or confirm, marked so they cannot be missed. */
export function Todo({ children }: { children: React.ReactNode }) {
  return <mark className="todo" title="To fill in or confirm before launch">{children}</mark>;
}

/** A plain title that may be a [placeholder] as a whole. */
export function Title({ text }: { text: string }) {
  return hasPlaceholder(text) ? <Todo>{text}</Todo> : text;
}
