-- 1) Refeições e metas: remove as regras que liberavam tudo para qualquer pessoa.
DROP POLICY IF EXISTS "Allow all operations on meal_records" ON public.meal_records;
DROP POLICY IF EXISTS "Allow all operations on daily_goals" ON public.daily_goals;

-- 2) Convites de assinatura: só admin lê. As funções usam a chave de serviço.
DROP POLICY IF EXISTS "Anyone can read valid tokens" ON public.registration_tokens;

-- 3) Perfis: quem não fez login não lê mais nada.
REVOKE SELECT ON public.profiles FROM anon;

CREATE OR REPLACE FUNCTION public.get_my_profile()
RETURNS SETOF public.profiles
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$ SELECT * FROM public.profiles WHERE id = auth.uid() $$;
REVOKE ALL ON FUNCTION public.get_my_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_profile() TO authenticated;

-- 4) has_role: fixa onde a função procura as tabelas.
ALTER FUNCTION public.has_role(uuid, public.app_role) SET search_path = public;

-- 5) Arquivos: ninguém mais consegue listar as fotos dos outros.
DROP POLICY IF EXISTS "Anyone can view assessment photos" ON storage.objects;
DROP POLICY IF EXISTS "finance_receipts_public_read" ON storage.objects;
DROP POLICY IF EXISTS "challenge-photos public read" ON storage.objects;
DROP POLICY IF EXISTS "Provador images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view files" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view nutritionist-ads" ON storage.objects;
DROP POLICY IF EXISTS "DM media public read" ON storage.objects;

DROP POLICY IF EXISTS "Dono le os proprios arquivos privados" ON storage.objects;
CREATE POLICY "Dono le os proprios arquivos privados" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id IN ('assessments', 'finance-receipts', 'challenge-photos', 'provador', 'nutritionist-ads', 'dm-media')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Admins leem arquivos de anuncios" ON storage.objects;
CREATE POLICY "Admins leem arquivos de anuncios" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'nutritionist-ads' AND public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE INDEX IF NOT EXISTS idx_dm_messages_storage_path ON public.dm_messages (storage_path) WHERE storage_path IS NOT NULL;
DROP POLICY IF EXISTS "Participantes leem fotos da conversa" ON storage.objects;
CREATE POLICY "Participantes leem fotos da conversa" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'dm-media'
    AND EXISTS (
      SELECT 1
      FROM public.dm_messages m
      JOIN public.dm_conversations c ON c.id = m.conversation_id
      WHERE m.storage_path = storage.objects.name
        AND m.sender_id::text = (storage.foldername(storage.objects.name))[1]
        AND auth.uid() IN (c.user_a, c.user_b)
    )
  );

-- Numa conversa, o outro participante só pode marcar como lida, nunca mudar o texto.
REVOKE UPDATE ON public.dm_messages FROM anon, authenticated;
GRANT UPDATE (read_at) ON public.dm_messages TO authenticated;

-- 6) Falhas do app: uma linha por tipo de falha, com contagem.
CREATE TABLE IF NOT EXISTS public.app_errors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fingerprint text NOT NULL UNIQUE,
  message text NOT NULL,
  stack text,
  route text,
  platform text,
  app_build text,
  occurrences integer NOT NULL DEFAULT 1,
  last_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);
ALTER TABLE public.app_errors ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.app_errors FROM anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.app_errors TO authenticated;
DROP POLICY IF EXISTS "Admins gerenciam falhas do app" ON public.app_errors;
CREATE POLICY "Admins gerenciam falhas do app" ON public.app_errors
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE OR REPLACE FUNCTION public.report_app_error(
  _message text, _stack text DEFAULT NULL, _route text DEFAULT NULL,
  _platform text DEFAULT NULL, _app_build text DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _msg text := left(coalesce(nullif(trim(_message), ''), 'Erro sem mensagem'), 500);
  _fp text := md5(left(coalesce(_message, ''), 500) || '|' || coalesce(left(_route, 200), '') || '|' || coalesce(left(_platform, 20), ''));
BEGIN
  UPDATE public.app_errors
     SET occurrences = occurrences + 1, last_seen_at = now(), resolved_at = NULL,
         last_user_id = auth.uid(), app_build = left(_app_build, 60), stack = left(_stack, 4000)
   WHERE fingerprint = _fp;
  IF FOUND THEN RETURN; END IF;
  -- Trava contra enxurrada: no máximo 100 tipos novos de falha por hora.
  IF (SELECT count(*) FROM public.app_errors WHERE first_seen_at > now() - interval '1 hour') >= 100 THEN RETURN; END IF;
  INSERT INTO public.app_errors (fingerprint, message, stack, route, platform, app_build, last_user_id)
  VALUES (_fp, _msg, left(_stack, 4000), left(_route, 200), left(_platform, 20), left(_app_build, 60), auth.uid())
  ON CONFLICT (fingerprint) DO UPDATE SET occurrences = app_errors.occurrences + 1, last_seen_at = now();
END $$;
REVOKE ALL ON FUNCTION public.report_app_error(text, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.report_app_error(text, text, text, text, text) TO anon, authenticated;