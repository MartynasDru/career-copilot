/** Opens the original job ad in a new tab. */
export function OpenAdLink({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-block text-sm text-accent underline underline-offset-4 hover:text-foreground"
    >
      Open ad
    </a>
  );
}
