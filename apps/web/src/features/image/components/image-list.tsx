"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import Link from "next/link";

import { Button } from "@imglink/ui/components/button";

import { CopyLinkButton } from "@/features/image/components/copy-link-button";
import { DeleteImageButton } from "@/features/image/components/delete-image-button";
import { useTRPC } from "@/trpc/react";

export function ImageList() {
  const trpc = useTRPC();
  const images = useInfiniteQuery(
    trpc.image.listMine.infiniteQueryOptions(
      {},
      { getNextPageParam: (lastPage) => lastPage.nextCursor },
    ),
  );

  if (images.isPending) {
    return <p className="text-muted-foreground">Loading your images…</p>;
  }
  if (images.isError) {
    return <p className="text-destructive">{images.error.message}</p>;
  }

  const items = images.data.pages.flatMap((page) => page.items);
  if (items.length === 0) {
    return (
      <p className="text-muted-foreground">
        You haven&apos;t uploaded any images yet.{" "}
        <Link href="/" className="underline">
          Upload one
        </Link>
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <ul className="divide-y rounded-md border">
        {items.map((item) => (
          <li key={item.publicId} className="flex items-center gap-4 p-3">
            <Link href={`/i/${item.publicId}`} className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element -- Next.js must not cache or resize shared images */}
              <img
                src={item.imageUrl}
                alt={`Image ${item.publicId}`}
                loading="lazy"
                className="size-16 rounded object-cover"
              />
            </Link>
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-medium">{item.publicId}</p>
              <p className="text-muted-foreground">
                {item.mimeType.replace("image/", "").toUpperCase()} ·{" "}
                {Math.ceil(item.sizeBytes / 1024)} KB ·{" "}
                {item.createdAt.toLocaleDateString()}
              </p>
            </div>
            <CopyLinkButton url={item.imageUrl} />
            <DeleteImageButton publicId={item.publicId} />
          </li>
        ))}
      </ul>

      {images.hasNextPage ? (
        <Button
          variant="outline"
          className="w-full"
          disabled={images.isFetchingNextPage}
          onClick={() => images.fetchNextPage()}
        >
          {images.isFetchingNextPage ? "Loading…" : "Load more"}
        </Button>
      ) : null}
    </div>
  );
}
