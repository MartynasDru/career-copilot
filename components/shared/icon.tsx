/** The lines of each icon, drawn on a grid of 16 by 16. */
const lines = {
  briefcase:
    "M4 5h8a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 12 13H4a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 4 5ZM6 5V3.5h4V5M2.5 8.5h11",
  person:
    "M8 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM3 13.5c.6-2.6 2.5-3.8 5-3.8s4.4 1.2 5 3.8",
  exit: "M6.5 2.5h-3v11h3M7 8h6.5M11 5.5 13.5 8 11 10.5",
};

export type IconName = keyof typeof lines;

/** Always goes next to a word, so screen readers skip the icon and read the word. */
export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0"
    >
      <path d={lines[name]} />
    </svg>
  );
}
