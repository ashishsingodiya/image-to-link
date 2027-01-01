"use client";

import { useRouter } from "next/navigation";

import { Button } from "@imglink/ui/components/button";

import { authClient } from "@/auth/client";

export function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <Button variant="outline" onClick={signOut}>
      Sign out
    </Button>
  );
}
