import type { Metadata } from "next";
import { Suspense } from "react";
import { Login } from "@/components/login/login";
import { LoginScene } from "@/components/login/login-scene";
import { SignInButton } from "@/components/login/sign-in-button";
import { TryDemoLink } from "@/components/login/try-demo-link";

export const metadata: Metadata = {
  title: "Log in | Career Copilot",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <LoginScene>
      {/* The button is there from the start, also before the address is read. */}
      <Suspense fallback={<SignInButton returnTo="/" />}>
        <Login searchParams={searchParams} />
      </Suspense>
      <TryDemoLink />
    </LoginScene>
  );
}
