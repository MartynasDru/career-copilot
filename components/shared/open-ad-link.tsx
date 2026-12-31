import { ExternalLink } from "lucide-react";
import { useContext } from "react";
import { DemoContext } from "./demo-context";

const look =
  "inline-flex items-center gap-2 text-sm text-accent underline underline-offset-4 hover:text-foreground";

/** Opens the original job ad in a new tab. In the demo it does nothing, because the jobs are made up. */
export function OpenAdLink({ url }: { url: string }) {
  const isDemo = useContext(DemoContext) !== null;
  const content = (
    <>
      <ExternalLink className="size-4" />
      Open ad
    </>
  );

  if (isDemo) {
    return (
      <button type="button" className={`cursor-pointer ${look}`}>
        {content}
      </button>
    );
  }

  return (
    <a href={url} target="_blank" rel="noreferrer" className={look}>
      {content}
    </a>
  );
}
