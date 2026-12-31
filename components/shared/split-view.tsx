import type { ReactNode } from "react";
import { PageHeader } from "./page-header";

type SplitViewProps = {
  title: string;
  /** Shown on the right of the title, e.g. a button. */
  headerExtra?: ReactNode;
  /** The left side, which scrolls on its own. */
  list: ReactNode;
  /** The selected job. */
  children: ReactNode;
};

/** The list and the selected job: side by side on a computer, one at a time on a phone. */
export function SplitView({
  title,
  headerExtra,
  list,
  children,
}: SplitViewProps) {
  return (
    // As tall as the screen, minus the layout's 0.5rem gap and 1px border above
    // and below. Otherwise the whole page scrolls a little too.
    <div className="md:flex md:h-[calc(100dvh-1rem-2px)]">
      <div className="flex flex-col border-line md:w-2/5 md:max-w-104 md:border-r">
        <PageHeader title={title}>{headerExtra}</PageHeader>
        <div className="min-h-0 flex-1 overflow-y-auto">{list}</div>
      </div>
      {children}
    </div>
  );
}
