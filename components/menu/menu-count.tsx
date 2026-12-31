type MenuCountProps = {
  count: number;
  /** What the number means, for screen readers, e.g. "to grade". */
  label: string;
  /** Makes the number amber. */
  isHighlighted?: boolean;
};

/** A number next to a menu link. Hidden when there is nothing to count. */
export function MenuCount({ count, label, isHighlighted }: MenuCountProps) {
  if (count === 0) return null;

  return (
    <span className={isHighlighted ? "text-accent" : "text-muted"}>
      {count}
      <span className="sr-only"> {label}</span>
    </span>
  );
}
