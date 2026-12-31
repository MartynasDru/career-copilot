import Link from "next/link";
import { DEMO_INBOX_PAGE } from "../demo/utils";

/** Opens the demo, for visitors who can't log in. */
export function TryDemoLink() {
  return (
    <Link
      href={DEMO_INBOX_PAGE}
      // The negative margin uses the card's own empty space, because the whole
      // page has to fit on a small phone.
      className="mt-1 -mb-3 flex min-h-11 items-center justify-center text-sm font-medium text-muted hover:text-foreground"
    >
      Try the demo
    </Link>
  );
}
