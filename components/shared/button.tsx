import type { ComponentProps } from "react";

export function Button({ className = "", ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={`cursor-pointer rounded-md border border-line px-3 py-1.5 hover:bg-foreground/10 disabled:cursor-default disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}
