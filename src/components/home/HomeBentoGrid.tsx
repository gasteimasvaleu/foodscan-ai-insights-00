import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { DailyAssessmentSummaryCard } from '@/components/DailyAssessmentSummaryCard';
import { DailyCalorieSummaryCard } from '@/components/DailyCalorieSummaryCard';
import { DailyFastingSummaryCard } from '@/components/DailyFastingSummaryCard';
import { DailyHydrationSummaryCard } from '@/components/DailyHydrationSummaryCard';
import { MiniBalanceCard } from '@/components/MiniBalanceCard';
import { TertiaryDeckRow } from '@/components/TertiaryDeckRow';
import { StepsSummaryCard } from './StepsSummaryCard';

export const HomeBentoGrid = () => (
  <section aria-labelledby="home-bento-title" className="space-y-2.5 motion-safe:animate-fade-in">
    <div className="flex items-baseline justify-between gap-3 px-1">
      <h2 id="home-bento-title" className="text-base text-foreground">Seu dia</h2>
      <p className="text-xs text-muted-foreground first-letter:uppercase">
        {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}
      </p>
    </div>

    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
      <div className="col-span-2">
        <DailyCalorieSummaryCard variant="bento" />
      </div>
      <div className="order-last col-span-2 md:order-none">
        <MiniBalanceCard variant="bento" />
      </div>
      <DailyHydrationSummaryCard variant="bento" />
      <DailyFastingSummaryCard variant="bento" />
      <StepsSummaryCard />
      <DailyAssessmentSummaryCard variant="bento" />
    </div>

    <TertiaryDeckRow />
  </section>
);
