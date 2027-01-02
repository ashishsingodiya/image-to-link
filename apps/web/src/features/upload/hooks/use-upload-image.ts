import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { isImageType, MAX_IMAGE_BYTES } from "@imglink/shared";

import { sendFile } from "@/features/upload/utils/send-file";
import { useTRPC } from "@/trpc/react";

/** Runs the three parts of an upload, one after the other. */
export function useUploadImage() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);
  const createUpload = useMutation(trpc.upload.create.mutationOptions());
  const completeUpload = useMutation(
    // Safe to repeat, so try again if the connection drops.
    trpc.upload.complete.mutationOptions({
      retry: (count, error) => count < 2 && !error.data,
    }),
  );

  const upload = useMutation({
    mutationFn: async (file: File) => {
      const mimeType = file.type;
      if (!isImageType(mimeType)) {
        throw new Error("Please choose a JPG, PNG, WebP, GIF or AVIF image.");
      }
      if (file.size > MAX_IMAGE_BYTES) {
        throw new Error("The image can be up to 10 MB.");
      }

      setProgress(0);

      // Part 1: ask our server for an upload link.
      const { publicId, uploadUrl, requiredHeaders } =
        await createUpload.mutateAsync({
          mimeType,
          sizeBytes: file.size,
        });

      // Part 2: send the file straight to storage.
      await sendFile({
        url: uploadUrl,
        headers: requiredHeaders,
        file,
        onProgress: setProgress,
      });

      // Part 3: ask our server to check the file and make it live.
      return completeUpload.mutateAsync({ publicId });
    },
    onSuccess: () =>
      queryClient.invalidateQueries(trpc.image.listMine.infiniteQueryFilter()),
  });

  return { ...upload, progress };
}
