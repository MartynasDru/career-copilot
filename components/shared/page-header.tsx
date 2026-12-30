import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  /** Shown on the right, e.g. a button. */
  children?: ReactNode;
};

export function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <header className="flex min-h-15 items-center justify-between border-b border-line px-5">
      <h1 className="font-semibold">{title}</h1>
      {children}
    </header>
  );
}
