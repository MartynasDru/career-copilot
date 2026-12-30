import { getLoginError } from "./get-login-error";
import { SignInButton } from "./sign-in-button";

type LoginProps = {
  searchParams: PageProps<"/login">["searchParams"];
};

// NextAuth adds both values to the page's address: what went wrong, and the page
// the visitor wanted to open.
export async function Login({ searchParams }: LoginProps) {
  const { error, callbackUrl } = await searchParams;
  const message = getLoginError(error);

  return (
    <>
      {message && (
        <p role="alert" className="mt-6 text-red-700 dark:text-red-400">
          {message}
        </p>
      )}
      <SignInButton
        returnTo={typeof callbackUrl === "string" ? callbackUrl : "/"}
      />
    </>
  );
}
