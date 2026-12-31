"use client"; // Runs in the browser, because the demo's profile lives only there.

import { ProfileForm } from "../profile/profile-form";
import { PageHeader } from "../shared/page-header";
import { DemoAccount } from "./demo-account";
import { demoCompanies } from "./demo-profile-data";
import { useDemoData } from "./hooks/use-demo-data";

export function DemoProfile() {
  const { profile } = useDemoData();

  return (
    <>
      <PageHeader title="Profile">
        {/* Only on a phone. On a computer, the account button is in the menu. */}
        <div className="md:hidden">
          <DemoAccount />
        </div>
      </PageHeader>
      <div className="max-w-6xl p-5 md:p-6">
        <ProfileForm profile={profile} companies={demoCompanies} />
      </div>
    </>
  );
}
