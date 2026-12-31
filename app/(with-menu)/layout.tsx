import type { ReactNode } from "react";
import { Menu } from "@/components/menu/menu";

// Every page in this folder gets the menu. The brackets keep the folder's name
// out of the page addresses, so the Profile page is still at /profile.
export default function LayoutWithMenu({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:flex-row md:p-2">
      <Menu />
      <main className="min-w-0 flex-1 bg-surface md:rounded-xl md:border md:border-line">
        {children}
      </main>
    </div>
  );
}
