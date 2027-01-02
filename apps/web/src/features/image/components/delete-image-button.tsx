"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@imglink/ui/components/alert-dialog";
import { Button } from "@imglink/ui/components/button";

import { useTRPC } from "@/trpc/react";

export function DeleteImageButton({ publicId }: { publicId: string }) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const deleteImage = useMutation(
    trpc.image.delete.mutationOptions({
      onSuccess: () =>
        queryClient.invalidateQueries(
          trpc.image.listMine.infiniteQueryFilter(),
        ),
    }),
  );

  return (
    <AlertDialog onOpenChange={() => deleteImage.reset()}>
      <AlertDialogTrigger render={<Button variant="destructive" size="sm" />}>
        Delete
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this image?</AlertDialogTitle>
          <AlertDialogDescription>
            Its link will stop working everywhere within a few minutes. This
            can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {deleteImage.error ? (
          <p className="text-sm text-destructive">
            {deleteImage.error.message}
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteImage.isPending}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleteImage.isPending}
            onClick={() => deleteImage.mutate({ publicId })}
          >
            {deleteImage.isPending ? "Deleting…" : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
