import React, { useState } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthBackground } from '@/components/AuthBackground';
import { useAuth } from '@/hooks/useAuth';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Crown, CheckCircle2, Apple } from 'lucide-react';

const APP_STORE_URL = 'https://apps.apple.com/app/we-diet/id6761124021';

const Auth = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const { signUp } = useAuth();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await signUp(email, password, name);

      if (result.error) {
        toast({
          title: "Erro no cadastro",
          description: result.error.message,
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      if (result.data?.user) {
        // Auto-login após signup
        await supabase.auth.signInWithPassword({ email, password });

        // Ativar assinatura VIP se houver token
        if (token) {
          console.log('🔑 Ativando assinatura VIP com token:', token);
          const { data: vipData, error: vipError } = await supabase.functions.invoke('activate-vip-subscription', {
            body: { token },
          });

          if (vipError) {
            console.error('❌ Erro ao ativar VIP:', vipError);
            toast({
              title: "⚠️ Cadastro feito, mas houve um erro ao ativar o acesso VIP",
              description: "Entre em contato com o suporte.",
              variant: "destructive",
            });
          } else {
            console.log('✅ VIP ativado:', vipData);
          }
        }
      }

      toast({
        title: "✅ Cadastro realizado com sucesso!",
        description: token ? "Seu acesso VIP foi ativado! Baixe o app." : "Agora baixe o app para começar sua jornada.",
      });

      setRegistered(true);
    } catch (err) {
      toast({
        title: "Erro",
        description: "Ocorreu um erro no cadastro. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAppStore = () => {
    window.open(APP_STORE_URL, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-primary pb-28">
      <AuthBackground />

      <div className="pt-32 pb-12 px-4">
        <div className="container mx-auto max-w-md">
          <Card className="liquid-glass rounded-3xl">
            <CardHeader className="text-center">
              {!registered ? (
                <>
                  {token && (
                    <div className="flex flex-col items-center gap-2 mb-2">
                      <Crown className="w-7 h-7 text-yellow-400 drop-shadow-lg" />
                      <span className="text-xs font-semibold uppercase tracking-wider text-yellow-300 bg-yellow-500/15 px-3 py-1 rounded-full">
                        Acesso VIP
                      </span>
                    </div>
                  )}
                  <CardTitle className="text-base font-semibold text-primary">
                    {token ? 'Você recebeu um Acesso VIP!' : 'Crie sua conta'}
                  </CardTitle>
                  {token && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Parabéns! Você foi selecionado(a) para ter acesso exclusivo ao <strong>We Diet</strong>. Preencha seus dados abaixo para ativar seu acesso.
                    </p>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <CheckCircle2 className="w-9 h-9 text-volt" />
                  <CardTitle className="text-base font-semibold text-primary">
                    Cadastro realizado!
                  </CardTitle>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {!registered ? (
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome</Label>
                    <Input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Senha</Label>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Cadastrando...' : 'Cadastrar'}
                  </Button>
                </form>
              ) : (
                <div className="flex flex-col items-center gap-5 py-4">
                  <p className="text-center text-muted-foreground">
                    Agora baixe o app na App Store para começar sua jornada fitness! 💪
                  </p>
                  <Button
                    onClick={handleOpenAppStore}
                    className="w-full flex items-center justify-center gap-2 bg-black hover:bg-gray-800 text-white rounded-xl py-6 text-sm"
                  >
                    <Apple className="w-5 h-5" />
                    Baixar na App Store
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Auth;
