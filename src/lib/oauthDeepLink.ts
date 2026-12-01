import { Capacitor } from '@capacitor/core';
import { supabase } from '@/integrations/supabase/client';

/**
 * Esquema de deep link usado para o retorno do OAuth (Google) no app nativo.
 * Precisa estar cadastrado em Supabase > Authentication > URL Configuration
 * > Redirect URLs, e no AndroidManifest (intent-filter) / Info.plist (URL Types).
 */
export const OAUTH_REDIRECT_URL = 'app.dietainteligente://auth/callback';

/**
 * Recebe a URL de retorno do OAuth e finaliza a sessao no Supabase.
 * Suporta tanto o fluxo PKCE (?code=) quanto o implicito (#access_token=).
 */
export const completeOAuthFromUrl = async (url: string): Promise<boolean> => {
  if (!url.startsWith(OAUTH_REDIRECT_URL)) return false;

  try {
    const parsed = new URL(url);
    const code = parsed.searchParams.get('code');
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) throw error;
      return true;
    }

    const hash = new URLSearchParams(parsed.hash.replace(/^#/, ''));
    const access_token = hash.get('access_token');
    const refresh_token = hash.get('refresh_token');
    if (access_token && refresh_token) {
      const { error } = await supabase.auth.setSession({ access_token, refresh_token });
      if (error) throw error;
      return true;
    }

    const errorDescription = parsed.searchParams.get('error_description') || hash.get('error_description');
    if (errorDescription) throw new Error(errorDescription);
    return false;
  } catch (err) {
    console.error('[OAuth] Falha ao concluir login via deep link:', err);
    throw err;
  } finally {
    try {
      const { Browser } = await import('@capacitor/browser');
      await Browser.close();
    } catch {}
  }
};

/**
 * Abre o provedor OAuth no navegador do sistema (Custom Tab / SFSafariViewController)
 * e deixa o retorno para o listener de appUrlOpen (ver useOAuthDeepLink).
 */
export const signInWithOAuthNative = async (provider: 'google' | 'apple'): Promise<void> => {
  if (!Capacitor.isNativePlatform()) {
    const { error } = await supabase.auth.signInWithOAuth({ provider });
    if (error) throw error;
    return;
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: OAUTH_REDIRECT_URL,
      skipBrowserRedirect: true,
      queryParams: provider === 'google' ? { prompt: 'select_account' } : undefined,
    },
  });
  if (error) throw error;
  if (!data?.url) throw new Error('URL de autenticacao nao retornada');

  const { Browser } = await import('@capacitor/browser');
  await Browser.open({ url: data.url, presentationStyle: 'popover' });
};
