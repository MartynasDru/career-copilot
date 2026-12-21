type SkillPillProps = {
  name: string;
  /** True if the user has this skill. */
  isMine: boolean;
};

export function SkillPill({ name, isMine }: SkillPillProps) {
  const color = isMine
    ? "bg-green-100 text-green-900 dark:bg-green-900 dark:text-green-100"
    : "bg-foreground/10";

  return <li className={`rounded-full px-3 py-1 ${color}`}>{name}</li>;
}
