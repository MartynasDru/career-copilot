import type { Metadata } from "next";
import { Suspense } from "react";
import { Login } from "@/components/login/login";

export const metadata: Metadata = {
  title: "Log in | Career Copilot",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="max-w-3xl p-8">
      <h1 className="text-3xl font-semibold">Career Copilot</h1>
      <Suspense>
        <Login searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
