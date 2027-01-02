/** Sends a file and reports progress, which `fetch` can't do for uploads. */
export function sendFile(opts: {
  url: string;
  headers: Record<string, string>;
  file: File;
  onProgress: (percent: number) => void;
}): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", opts.url);
    for (const [name, value] of Object.entries(opts.headers)) {
      request.setRequestHeader(name, value);
    }

    request.upload.onprogress = (event) => {
      opts.onProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () => {
      if (request.status === 200) resolve();
      else reject(new Error("Upload failed. Please try again."));
    };
    request.onerror = () => {
      reject(new Error("Upload failed. Please check your connection."));
    };

    request.send(opts.file);
  });
}
