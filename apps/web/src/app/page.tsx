import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@imglink/ui/components/card";

import { UploadForm } from "@/features/upload/components/upload-form";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center p-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload an image</CardTitle>
          <CardDescription>Get a link you can share anywhere.</CardDescription>
        </CardHeader>
        <CardContent>
          <UploadForm />
        </CardContent>
      </Card>
    </main>
  );
}
