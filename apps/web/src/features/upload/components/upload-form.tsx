"use client";

import { useState } from "react";

import { IMAGE_TYPES } from "@imglink/shared";
import { Button } from "@imglink/ui/components/button";

import { useUploadImage } from "@/features/upload/hooks/use-upload-image";

export function UploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const upload = useUploadImage();

  const imageUrl = upload.data?.imageUrl;

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (file) upload.mutate(file);
      }}
    >
      <input
        type="file"
        aria-label="Image"
        accept={IMAGE_TYPES.join(",")}
        disabled={upload.isPending}
        className="block w-full rounded-md border p-2 text-sm"
        onChange={(event) => {
          setFile(event.target.files?.[0] ?? null);
          upload.reset();
        }}
      />

      <Button
        type="submit"
        className="w-full"
        disabled={!file || upload.isPending}
      >
        {upload.isPending ? `Uploading… ${upload.progress}%` : "Upload"}
      </Button>

      {upload.error ? (
        <p className="text-sm text-destructive">{upload.error.message}</p>
      ) : null}
      {imageUrl ? (
        <p className="text-sm break-all">
          Your link:{" "}
          <a href={imageUrl} className="underline">
            {imageUrl}
          </a>
        </p>
      ) : null}
    </form>
  );
}
