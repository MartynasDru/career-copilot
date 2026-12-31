import type { ComponentProps } from "react";

const looks = {
  normal: "border-line bg-control hover:bg-line",
  /** For the button that finishes a form, e.g. "Save". */
  main: "border-accent bg-accent text-on-accent hover:opacity-90",
  /** For less important actions, e.g. "Delete". */
  quiet: "border-transparent text-muted hover:text-foreground",
};

type ButtonProps = ComponentProps<"button"> & { look?: keyof typeof looks };

export function Button({
  look = "normal",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      // min-h-11 is 44 px, big enough to tap with a finger.
      className={`min-h-11 cursor-pointer rounded-lg border px-4 text-sm font-medium disabled:cursor-default disabled:opacity-50 ${looks[look]} ${className}`}
      {...props}
    />
  );
}
