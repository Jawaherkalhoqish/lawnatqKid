import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

// Signs a private file reference on the fly; public URLs pass straight through.
export function PrivateImage({ fileUri, alt = "", className, fittingType = "fill" }) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    let alive = true;
    if (!fileUri) {
      setUrl("");
      return;
    }
    if (/^https?:\/\//.test(fileUri)) {
      setUrl(fileUri);
      return;
    }
    base44.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri })
      .then((result) => {
        if (alive) setUrl(result?.signed_url || "");
      })
      .catch(() => {
        if (alive) setUrl("");
      });
    return () => {
      alive = false;
    };
  }, [fileUri]);

  if (!url) return <div className={cn("animate-pulse rounded-2xl bg-muted", className)} aria-hidden="true" />;
  return <Image src={url} alt={alt} className={className} fittingType={fittingType} />;
}