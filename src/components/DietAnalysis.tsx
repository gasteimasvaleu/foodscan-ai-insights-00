import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DailyControlSection } from '@/components/DailyControlSection';

interface DietAnalysisProps {
  analysis: string;
  isLoading: boolean;
  goals?: any;
  consumed?: any;
}

export const DietAnalysis = ({ analysis, isLoading }: DietAnalysisProps) => {
  const handleWhatsAppShare = () => {
    const message = `🍎 *Análise da Minha Dieta*\n\n${analysis}`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  if (isLoading) {
    return (
      <DailyControlSection title="Análise do dia">
        <div className="mt-3 flex items-center gap-3 border-t border-border/70 pt-4">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-xs text-muted-foreground">Nossa IA está analisando seus dados nutricionais...</p>
        </div>
      </DailyControlSection>
    );
  }

  if (!analysis) return null;

  return (
    <DailyControlSection title="Análise do dia" aside={<span className="text-[11px] text-muted-foreground">Feedback nutricional</span>}>
      <p className="mt-3 whitespace-pre-wrap border-t border-border/70 pt-4 text-sm leading-6 text-foreground">
        {analysis}
      </p>
      <Button onClick={handleWhatsAppShare} className="mt-4 h-10 w-full rounded-full text-xs sm:w-auto sm:px-5">
        <MessageCircle className="h-4 w-4" />
        Enviar pelo WhatsApp
      </Button>
    </DailyControlSection>
  );
};
