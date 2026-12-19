import { supabase } from "@/integrations/supabase/client";

/** Buckets com fotos pessoais: só abrem com link temporário. */
const PRIVATE_BUCKETS = ["assessments", "finance-receipts", "dm-media", "challenge-photos"];
const EXPIRES_IN = 60 * 60; // 1 hora
const REUSE_FOR = 50 * 60 * 1000;

const cache = new Map<string, { promise: Promise<string>; until: number }>();

/** Separa bucket e caminho de um link salvo no banco; null se o arquivo não for privado. */
export function parsePrivateUrl(url: string | null | undefined): { bucket: string; path: string } | null {
  const match = url?.match(/\/storage\/v1\/object\/(?:public|sign)\/([^/]+)\/([^?]+)/);
  if (!match || !PRIVATE_BUCKETS.includes(match[1])) return null;
  return { bucket: match[1], path: decodeURIComponent(match[2]) };
}

/** Devolve um link que abre a foto: temporário para as privadas, o próprio link para as demais. */
export function resolveFileUrl(url: string): Promise<string> {
  const file = parsePrivateUrl(url);
  if (!file) return Promise.resolve(url);

  const key = `${file.bucket}/${file.path}`;
  const cached = cache.get(key);
  if (cached && cached.until > Date.now()) return cached.promise;

  const promise = supabase.storage
    .from(file.bucket)
    .createSignedUrl(file.path, EXPIRES_IN)
    .then(({ data, error }) => {
      if (error || !data?.signedUrl) {
        cache.delete(key);
        return url;
      }
      return data.signedUrl;
    });
  cache.set(key, { promise, until: Date.now() + REUSE_FOR });
  return promise;
}
