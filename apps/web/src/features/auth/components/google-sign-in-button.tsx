"use client";

import { useState } from "react";

import { Button } from "@imglink/ui/components/button";

import { authClient } from "@/auth/client";

export function GoogleSignInButton() {
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function signIn() {
    setPending(true);
    setErrorMessage(null);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
      errorCallbackURL: "/login",
    });
    // On success the browser goes to Google, so this only runs on failure.
    if (error) {
      setPending(false);
      setErrorMessage(error.message ?? "Unable to sign in with Google.");
    }
  }

  return (
    <div className="space-y-3">
      <Button size="lg" className="w-full" onClick={signIn} disabled={pending}>
        {pending ? "Redirecting…" : "Continue with Google"}
      </Button>
      {errorMessage ? (
        <p className="text-sm text-destructive">{errorMessage}</p>
      ) : null}
    </div>
  );
}
