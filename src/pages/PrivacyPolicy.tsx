import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield } from 'lucide-react';
import { healthProviderName } from '@/lib/healthProvider';

const CONTACT_EMAIL = 'livia.bibliatoonkids@gmail.com';
const FULL_POLICY_URL = 'https://app.dietainteligente.app/privacypolicy.html';

const PrivacyPolicy = () => {
  const health = healthProviderName();
  return (
    <div className="min-h-screen bg-gradient-primary pb-28">
      <Navbar />
      <div className="pt-[calc(env(safe-area-inset-top)+4rem)] pb-12 px-2">
        <div className="container mx-auto max-w-4xl px-[13px]">
          <div className="mb-6 animate-fade-in">
            <div className="bg-gradient-to-r from-primary/20 via-primary/25 to-primary/30 backdrop-blur-xl border border-white/30 shadow-lg rounded-2xl px-5 py-3 flex items-center gap-3">
              <div className="bg-gradient-to-br from-primary to-accent p-2.5 rounded-xl shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-[#FD46A1]">Política de Privacidade</h1>
            </div>
          </div>
          <Card className="bg-white/90 backdrop-blur-sm shadow-xl border border-white/20 animate-scale-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl font-bold text-primary-600">
                <div className="bg-primary-100 rounded-full p-2">
                  <Shield className="w-6 h-6 text-primary-600" />
                </div>
                Política de Privacidade
              </CardTitle>
              <p className="text-sm text-gray-500">
                We Diet - Dieta Inteligente · Desenvolvedora: Livia Frade de Oliveira Lima · Atualizada em 2 de dezembro de 2026
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4 text-gray-700">
                <h3 className="text-lg font-semibold text-primary-600">Quem somos</h3>
                <p>
                  O We Diet - Dieta Inteligente é publicado por Livia Frade de Oliveira Lima. Dúvidas e pedidos sobre seus dados:{' '}
                  <a className="underline text-primary-600" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                </p>

                <h3 className="text-lg font-semibold text-primary-600">Quais dados coletamos</h3>
                <p>
                  Dados da conta (nome, e-mail, foto opcional), perfil nutricional (sexo, idade, altura, peso, objetivo e metas),
                  refeições e fotos de alimentos que você registra, dados de saúde lidos do {health} com a sua autorização
                  (passos, calorias ativas, peso e treinos), conteúdo que você publica na comunidade, status da assinatura e
                  registros técnicos de erro.
                </p>

                <h3 className="text-lg font-semibold text-primary-600">Como usamos</h3>
                <p>
                  Para manter sua conta, calcular metas e planos alimentares, analisar fotos de alimentos com inteligência
                  artificial, sincronizar sua atividade física, validar sua assinatura e melhorar o app. Não vendemos seus dados
                  e não exibimos anúncios.
                </p>

                <h3 className="text-lg font-semibold text-primary-600">Com quem compartilhamos</h3>
                <p>
                  Somente com os serviços necessários para o app funcionar: Supabase (banco de dados e login), provedores de
                  inteligência artificial (apenas fotos e descrições de alimentos, nunca seus dados de saúde), RevenueCat e as
                  lojas Google Play e App Store (assinaturas) e Open Food Facts (informações de produtos).
                </p>

                <h3 className="text-lg font-semibold text-primary-600">Dados de saúde ({health})</h3>
                <p>
                  Os dados do {health} são usados apenas para o seu resumo diário e cálculo de metas. Nunca são usados para
                  publicidade nem compartilhados com terceiros. Você pode revogar o acesso a qualquer momento nas permissões do
                  {' '}{health}.
                </p>

                <h3 className="text-lg font-semibold text-primary-600">Por quanto tempo guardamos</h3>
                <p>
                  Seus dados ficam guardados enquanto a sua conta existir e são apagados em até 30 dias após a exclusão da conta.
                  Registros técnicos de erro são mantidos por até 90 dias. Dados fiscais de assinatura seguem o prazo legal.
                </p>

                <h3 className="text-lg font-semibold text-primary-600">Como excluir seus dados</h3>
                <p>
                  Em Perfil &gt; Excluir conta você apaga a conta e todos os dados na hora. Também pode pedir a exclusão por
                  e-mail para <a className="underline text-primary-600" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
                  respondemos em até 7 dias úteis.
                </p>

                <h3 className="text-lg font-semibold text-primary-600">Segurança</h3>
                <p>
                  Os dados trafegam criptografados e ficam em servidores com controle de acesso por usuário. Senhas são
                  armazenadas apenas como hash.
                </p>

                <p className="text-sm text-gray-500">
                  A versão completa desta política está em{' '}
                  <a className="underline" href={FULL_POLICY_URL} target="_blank" rel="noreferrer">{FULL_POLICY_URL}</a>.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
