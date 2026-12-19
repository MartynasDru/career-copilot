import { convert } from "html-to-text";

/** One job ad. Every job board's reply is turned into this format. */
export type Job = {
  id: string;
  title: string;
  location: string;
  url: string;
  /** The full ad, without any HTML. */
  adText: string;
  /** E.g. "$100,000 – $120,000", or null if the ad states no salary. */
  salary: string | null;
};

/** Returns e.g. "$100,000 – $120,000", or one amount if both are the same. */
export function formatPayRange(min: number, max: number, currency: string) {
  const format = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger", // "$100", but still "$22.50"
  });

  return min === max
    ? format.format(min)
    : `${format.format(min)} – ${format.format(max)}`;
}

/** Turns an ad's HTML into plain text. */
export function toPlainText(html: string) {
  return convert(html, {
    wordwrap: false,
    selectors: [
      { selector: "a", options: { ignoreHref: true } },
      { selector: "img", format: "skip" },
      // Headings are written in capitals by default, which would turn
      // "TypeScript" into "TYPESCRIPT".
      ...["h1", "h2", "h3", "h4", "h5", "h6"].map((selector) => ({
        selector,
        options: { uppercase: false },
      })),
    ],
  });
}
