import type { Metadata } from "next";
import { redirect } from "next/navigation";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@imglink/ui/components/card";

import { getSession } from "@/auth/server";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getSession()) redirect("/dashboard");
  const { error } = await searchParams;

  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col justify-center p-6">
      <Card>
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
          <CardDescription>
            Manage your images and get more uploads.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {error ? (
            <p className="text-sm text-destructive">
              Sign in failed. Please try again.
            </p>
          ) : null}
          <GoogleSignInButton />
        </CardContent>
      </Card>
    </main>
  );
}
