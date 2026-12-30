type SkillPillProps = {
  name: string;
  /** True if the user has this skill. */
  isMine: boolean;
};

export function SkillPill({ name, isMine }: SkillPillProps) {
  const color = isMine
    ? "bg-positive-surface text-positive"
    : "bg-control text-muted";

  return <li className={`rounded-full px-3 py-1 ${color}`}>{name}</li>;
}
