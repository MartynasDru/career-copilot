import type { ReactNode } from "react";

export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    // With role="alert", screen readers read it out as soon as it appears.
    <p role="alert" className="text-sm text-error">
      {children}
    </p>
  );
}
