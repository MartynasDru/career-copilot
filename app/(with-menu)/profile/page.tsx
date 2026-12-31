import type { Metadata } from "next";
import { Suspense } from "react";
import { Account } from "@/components/account/account";
import { Profile } from "@/components/profile/profile";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Profile | Career Copilot",
};

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Profile">
        {/* Only on a phone. On a computer, the account button is in the menu. */}
        <div className="md:hidden">
          <Suspense>
            <Account />
          </Suspense>
        </div>
      </PageHeader>
      <div className="max-w-6xl p-5 md:p-6">
        <Suspense fallback={<p>Loading your profile…</p>}>
          <Profile />
        </Suspense>
      </div>
    </>
  );
}
