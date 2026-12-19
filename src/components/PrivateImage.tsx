import { useEffect, useState, type ImgHTMLAttributes } from "react";
import { parsePrivateUrl, resolveFileUrl } from "@/lib/privateFiles";
import { cn } from "@/lib/utils";

interface PrivateImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src: string | null | undefined;
}

/** <img> para fotos pessoais: troca o link salvo por um link temporário antes de mostrar. */
export function PrivateImage({ src, alt = "", className, ...props }: PrivateImageProps) {
  const [url, setUrl] = useState<string | null>(() => (parsePrivateUrl(src) ? null : src ?? null));

  useEffect(() => {
    let active = true;
    if (!src || !parsePrivateUrl(src)) {
      setUrl(src ?? null);
      return;
    }
    setUrl(null);
    resolveFileUrl(src).then((resolved) => {
      if (active) setUrl(resolved);
    });
    return () => {
      active = false;
    };
  }, [src]);

  if (!src) return <div aria-hidden className={cn("bg-white/10", className)} />;
  if (!url) return <div aria-hidden className={cn("min-h-10 animate-pulse bg-white/10", className)} />;
  return <img src={url} alt={alt} className={className} {...props} />;
}
