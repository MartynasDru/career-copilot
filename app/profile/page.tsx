import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Profile } from "@/components/profile/profile";

export const metadata: Metadata = {
  title: "Profile | Career Copilot",
};

export default function ProfilePage() {
  return (
    <main className="max-w-3xl p-8">
      <Link href="/" className="text-sm underline">
        Back to jobs
      </Link>
      <h1 className="mt-4 text-3xl font-semibold">Profile</h1>
      <Suspense fallback={<p className="mt-6">Loading your profile…</p>}>
        <Profile />
      </Suspense>
    </main>
  );
}
