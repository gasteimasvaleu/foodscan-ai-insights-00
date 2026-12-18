import { useEffect } from 'react';
import { Footprints } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useHealthKit } from '@/hooks/useHealthKit';
import { cn } from '@/lib/utils';
import { bentoBaseClasses, bentoToneClasses } from './BentoCard';

const STEP_GOAL = 10000;

export const StepsSummaryCard = () => {
  const navigate = useNavigate();
  const { isSupported, isConnected, dailySteps, isLoading, refreshData } = useHealthKit();

  useEffect(() => {
    if (isSupported && isConnected) refreshData();
  }, [isSupported, isConnected, refreshData]);

  const percentage = Math.min(dailySteps / STEP_GOAL, 1);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - percentage);

  return (
    <button
      type="button"
      onClick={() => navigate('/apple-health')}
      className={cn(
        bentoBaseClasses,
        bentoToneClasses.light,
        'min-h-[190px] w-full p-4 text-left hover:shadow-bento-lg active:scale-[0.99]'
      )}
    >
      <p className="text-base text-foreground">Passos</p>
      {isSupported && isConnected ? (
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="relative h-16 w-16 min-[420px]:h-[76px] min-[420px]:w-[76px] shrink-0">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-700"
              />
            </svg>
            <Footprints className="absolute inset-0 m-auto h-5 w-5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl font-black leading-none text-foreground">
              {isLoading ? '…' : dailySteps.toLocaleString('pt-BR')}
            </p>
            <p className="mt-1.5 text-[11px] leading-tight text-muted-foreground">Meta {STEP_GOAL.toLocaleString('pt-BR')}</p>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-1 flex-col items-start justify-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10">
            <Footprints className="h-5 w-5 text-primary" />
          </div>
          <p className="mt-3 text-sm text-foreground">Conectar saúde</p>
          <p className="mt-1 text-[11px] leading-snug text-muted-foreground">Acompanhe seus passos e atividades.</p>
        </div>
      )}
    </button>
  );
};
