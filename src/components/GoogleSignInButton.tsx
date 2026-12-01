import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { signInWithOAuthNative } from '@/lib/oauthDeepLink';
import { toast } from '@/hooks/use-toast';

interface GoogleSignInButtonProps {
  disabled?: boolean;
  label?: string;
}

export const GoogleSignInButton = ({ disabled = false, label }: GoogleSignInButtonProps) => {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithOAuthNative('google');
      // No app nativo a sessao e concluida pelo useOAuthDeepLink quando o
      // navegador volta para app.dietainteligente://auth/callback.
    } catch (err: any) {
      console.error('[GoogleSignIn] Unexpected error:', err);
      toast({
        title: 'Erro no login com Google',
        description: err?.message || 'Nao foi possivel fazer login com Google.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const googleSvg = (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.6 3.9-5.4 3.9-3.3 0-5.9-2.7-5.9-6s2.6-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
    </svg>
  );

  const buttonLabel = label || (loading ? 'Entrando...' : 'Continuar com Google');

  return (
    <Button
      onClick={handleGoogleSignIn}
      disabled={loading || disabled}
      variant="outline"
      className="w-full flex items-center justify-center gap-2 bg-white text-gray-800 hover:bg-gray-100 border-gray-300 disabled:opacity-50"
    >
      {googleSvg}
      {buttonLabel}
    </Button>
  );
};
