import type { Metadata } from "next";
import { Suspense } from "react";
import { LogOutButton } from "@/components/login/log-out-button";
import { Profile } from "@/components/profile/profile";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Profile | Career Copilot",
};

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Profile">
        {/* Only on a phone. On a computer, "Log out" is in the menu. */}
        <div className="md:hidden">
          <LogOutButton />
        </div>
      </PageHeader>
      <div className="mx-auto max-w-3xl px-5 pb-8">
        <Suspense fallback={<p className="mt-6">Loading your profile…</p>}>
          <Profile />
        </Suspense>
      </div>
    </>
  );
}
