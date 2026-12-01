import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { completeOAuthFromUrl } from '@/lib/oauthDeepLink';
import { toast } from '@/hooks/use-toast';

/**
 * Escuta o retorno do OAuth (deep link app.dietainteligente://auth/callback)
 * no app nativo e conclui a sessao no Supabase.
 */
export const useOAuthDeepLink = () => {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let handle: { remove: () => void } | null = null;

    import('@capacitor/app').then(({ App }) => {
      App.addListener('appUrlOpen', async ({ url }) => {
        try {
          const done = await completeOAuthFromUrl(url);
          if (done) sessionStorage.setItem('skipSplash', 'true');
        } catch (err: any) {
          toast({
            title: 'Erro no login',
            description: err?.message || 'Nao foi possivel concluir o login.',
            variant: 'destructive',
          });
        }
      }).then((h) => { handle = h; });
    });

    return () => { handle?.remove(); };
  }, []);
};
