import { ExternalLink } from "lucide-react";

/** Opens the original job ad in a new tab. */
export function OpenAdLink({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 text-sm text-accent underline underline-offset-4 hover:text-foreground"
    >
      <ExternalLink className="size-4" />
      Open ad
    </a>
  );
}
