import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText } from 'lucide-react';

const TermsOfUse = () => {
  return (
    <div className="min-h-screen bg-gradient-primary pb-28">
      <Navbar />
      <div className="pt-[calc(env(safe-area-inset-top)+4rem)] pb-12 px-2">
        <div className="container mx-auto max-w-4xl px-[13px]">
          <div className="mb-6 animate-fade-in">
            <div className="glass-panel rounded-3xl px-3.5 py-2.5 flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-full bg-primary/20 text-[#FF7DBE]">
                <FileText className="size-[18px]" />
              </div>
              <h1 className="text-lg font-semibold text-foreground">Termos de Uso</h1>
            </div>
          </div>

          <Card className="bg-white/[0.07] backdrop-blur-sm shadow-xl border border-white/20 animate-scale-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl font-bold text-primary">
                <div className="bg-primary/15 rounded-full p-2">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                Termos de Uso
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4 text-foreground/85">
                <h3 className="text-lg font-semibold text-primary">Aceitação dos Termos</h3>
                <p>Ao usar o We Diet, você concorda em cumprir estes termos de uso. Se você não concordar com qualquer parte destes termos, não use nosso serviço.</p>

                <h3 className="text-lg font-semibold text-primary">Uso Permitido</h3>
                <p>
                  Você pode usar nosso aplicativo para fins pessoais e não comerciais. É proibido usar o serviço para
                  atividades ilegais ou que violem os direitos de terceiros.
                </p>

                <h3 className="text-lg font-semibold text-primary">Limitação de Responsabilidade</h3>
                <p>
                  As informações nutricionais fornecidas são estimativas baseadas em análise de IA. Consulte sempre um
                  profissional de saúde qualificado para orientação médica ou nutricional específica.
                </p>

                <h3 className="text-lg font-semibold text-primary">Assinatura e Pagamento</h3>
                <p>
                  O acesso completo ao We Diet requer uma assinatura mensal. Os pagamentos são processados de forma segura
                  e você pode cancelar sua assinatura a qualquer momento.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TermsOfUse;
