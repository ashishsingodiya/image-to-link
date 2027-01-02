import { TRPCError } from "@trpc/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@imglink/ui/components/card";

import { getServerCaller } from "@/trpc/server";

export const metadata: Metadata = {
  title: "Shared image",
  robots: { index: false },
};

async function getImage(publicId: string) {
  const caller = await getServerCaller();
  try {
    return await caller.image.byPublicId({ publicId });
  } catch (error) {
    if (
      error instanceof TRPCError &&
      (error.code === "NOT_FOUND" || error.code === "BAD_REQUEST")
    ) {
      notFound();
    }
    throw error;
  }
}

export default async function ImagePage({
  params,
}: PageProps<"/i/[publicId]">) {
  const { publicId } = await params;
  const image = await getImage(publicId);

  return (
    <main className="mx-auto max-w-md p-6">
      <Card>
        <CardHeader>
          <CardTitle>{image.publicId}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- Next.js must not cache or resize shared images */}
          <img src={image.imageUrl} alt="Shared image" className="w-full" />
          <p>Type: {image.mimeType}</p>
          <p>Size: {Math.ceil(image.sizeBytes / 1024)} KB</p>
          <p>Expires: {image.expiresAt?.toISOString() ?? "Never"}</p>
        </CardContent>
      </Card>
    </main>
  );
}
