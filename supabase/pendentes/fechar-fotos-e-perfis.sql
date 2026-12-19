-- PARTE 2: rodar SÓ depois que o site estiver publicado e os apps atualizados (Web build do Appflow).
-- Antes disso, a versão antiga do app deixaria de mostrar fotos e o próprio perfil.

-- Os links diretos das fotos privadas param de funcionar; o app usa links temporários (src/lib/privateFiles.ts).
UPDATE storage.buckets SET public = false
 WHERE id IN ('assessments', 'finance-receipts', 'dm-media', 'challenge-photos');

-- De outras pessoas, só dá para ler nome, foto e bio. O próprio perfil vem de get_my_profile().
REVOKE SELECT ON public.profiles FROM anon, authenticated;
GRANT SELECT (id, name, avatar_url, cover_url, bio, created_at) ON public.profiles TO authenticated;
