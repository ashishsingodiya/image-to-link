import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getSession } from "@/auth/server";
import { SignOutButton } from "@/features/auth/components/sign-out-button";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Welcome, {session.user.name}</h1>
      <p className="text-muted-foreground">
        {session.user.email} · {session.user.role}
      </p>
      <SignOutButton />
    </main>
  );
}
