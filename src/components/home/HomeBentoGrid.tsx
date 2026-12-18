import { DailyAssessmentSummaryCard } from '@/components/DailyAssessmentSummaryCard';
import { DailyCalorieSummaryCard } from '@/components/DailyCalorieSummaryCard';
import { DailyFastingSummaryCard } from '@/components/DailyFastingSummaryCard';
import { DailyHydrationSummaryCard } from '@/components/DailyHydrationSummaryCard';
import { MiniBalanceCard } from '@/components/MiniBalanceCard';
import { TertiaryDeckRow } from '@/components/TertiaryDeckRow';
import { StepsSummaryCard } from './StepsSummaryCard';

const entrance = (delay: number) => ({
  className: 'motion-safe:animate-fade-in',
  style: { animationDelay: `${delay}ms` },
});

export const HomeBentoGrid = () => (
  <section aria-labelledby="home-bento-title" className="space-y-3">
    <div className="flex items-end justify-between gap-3 px-1">
      <h2 id="home-bento-title" className="text-base text-foreground">Seu dia</h2>
      <p className="text-[11px] text-muted-foreground">Acompanhe seu progresso</p>
    </div>

    <div {...entrance(40)}>
      <DailyCalorieSummaryCard variant="bento" />
    </div>

    <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 items-stretch motion-safe:animate-fade-in" style={{ animationDelay: '100ms' }}>
      <DailyHydrationSummaryCard variant="bento" />
      <DailyFastingSummaryCard variant="bento" />
    </div>

    <div {...entrance(160)}>
      <MiniBalanceCard variant="bento" />
    </div>

    <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 items-stretch motion-safe:animate-fade-in" style={{ animationDelay: '220ms' }}>
      <StepsSummaryCard />
      <DailyAssessmentSummaryCard variant="bento" />
    </div>

    <div {...entrance(280)}>
      <TertiaryDeckRow />
    </div>
  </section>
);
