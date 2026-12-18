
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CountUp, MetricAurora, metricTileLight } from '@/components/metrics/MetricShell';
import { BentoAction, BentoCard, BentoSkeleton } from '@/components/home/BentoCard';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Flame } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { format } from 'date-fns';

interface DailyData {
  goalCalories: number;
  goalCarbs: number;
  goalProteins: number;
  goalFats: number;
  consumedCalories: number;
  consumedCarbs: number;
  consumedProteins: number;
  consumedFats: number;
  burnedCalories: number;
}

interface DailyCalorieSummaryCardProps {
  variant?: 'slide' | 'bento';
}

export const DailyCalorieSummaryCard = ({ variant = 'slide' }: DailyCalorieSummaryCardProps) => {
  const isBento = variant === 'bento';
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DailyData | null>(null);
  const [hasGoals, setHasGoals] = useState(true);

  useEffect(() => {
    if (!user?.id) return;

    const fetchData = async () => {
      const today = format(new Date(), 'yyyy-MM-dd');

      const [goalsRes, mealsRes, exerciseRes] = await Promise.all([
        supabase
          .from('daily_goals')
          .select('calories, carbohydrates, proteins, fats')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1),
        supabase
          .from('meal_records')
          .select('calories, carbohydrates, proteins, fats')
          .eq('user_id', user.id)
          .gte('meal_time', `${today}T00:00:00`)
          .lte('meal_time', `${today}T23:59:59`),
        supabase
          .from('exercise_records')
          .select('calories_burned')
          .eq('user_id', user.id)
          .eq('date', today),
      ]);

      const goal = goalsRes.data?.[0];
      if (!goal) {
        setHasGoals(false);
        return;
      }

      const meals = mealsRes.data || [];
      const exercises = exerciseRes.data || [];

      const consumedCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
      const consumedCarbs = meals.reduce((sum, m) => sum + Number(m.carbohydrates || 0), 0);
      const consumedProteins = meals.reduce((sum, m) => sum + Number(m.proteins || 0), 0);
      const consumedFats = meals.reduce((sum, m) => sum + Number(m.fats || 0), 0);
      const burnedCalories = exercises.reduce((sum, e) => sum + Number(e.calories_burned || 0), 0);

      setData({
        goalCalories: goal.calories,
        goalCarbs: goal.carbohydrates,
        goalProteins: goal.proteins,
        goalFats: goal.fats,
        consumedCalories,
        consumedCarbs,
        consumedProteins,
        consumedFats,
        burnedCalories,
      });
      setHasGoals(true);
    };

    fetchData();
  }, [user?.id]);

  if (!user) return null;

  if (isBento && (!hasGoals || !data)) {
    return (
      <BentoCard
        tone="dark"
        size="wide"
        title="Calorias"
        onClick={() => navigate('/controle-diario')}
        className="h-full"
        aria-label="Abrir Controle Diário"
        footer={
          !hasGoals ? (
            <BentoAction accent="inverse" onClick={(e) => { e.stopPropagation(); navigate('/controle-diario'); }}>
              Configurar metas
            </BentoAction>
          ) : undefined
        }
      >
        {!hasGoals ? (
          <p className="mt-2 text-[13px] leading-snug text-bento-on/70">
            Defina suas metas de calorias e macros para acompanhar o dia.
          </p>
        ) : (
          <BentoSkeleton dark />
        )}
      </BentoCard>
    );
  }

  // CTA when no goals
  if (!hasGoals) {
    return (
      <div className={`w-full flex flex-col items-center justify-center bg-gradient-to-br from-pink-100 to-pink-200 p-4 h-full rounded-xl`}>
        <Flame className="w-10 h-10 text-orange-500 mb-2" />
        <p className="text-sm font-semibold text-foreground mb-1">Configure suas metas</p>
        <p className="text-xs text-muted-foreground text-center mb-3">
          Defina suas calorias e macros diários para acompanhar seu progresso
        </p>
        <button
          onClick={() => navigate('/controle-diario')}
          className="text-xs font-medium text-primary underline"
        >
          Ir para Controle Diário
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={`w-full flex items-center justify-center bg-gradient-to-br from-pink-100 to-pink-200 h-full rounded-xl`}>
        <div className="animate-pulse text-sm text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  const remaining = Math.max(0, data.goalCalories - data.consumedCalories);
  const consumedPercent = data.goalCalories > 0 ? Math.min(100, (data.consumedCalories / data.goalCalories) * 100) : 0;
  const carbsPercent = data.goalCarbs > 0 ? Math.min(100, (data.consumedCarbs / data.goalCarbs) * 100) : 0;
  const proteinsPercent = data.goalProteins > 0 ? Math.min(100, (data.consumedProteins / data.goalProteins) * 100) : 0;
  const fatsPercent = data.goalFats > 0 ? Math.min(100, (data.consumedFats / data.goalFats) * 100) : 0;

  // SVG ring params
  const ringSize = 80;
  const strokeWidth = 8;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (consumedPercent / 100) * circumference;

  if (isBento) {
    const ringRadius = 28;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const ringOffset = ringCircumference - (consumedPercent / 100) * ringCircumference;

    return (
      <BentoCard
        tone="dark"
        size="wide"
        title="Calorias"
        aside={`Meta ${data.goalCalories.toLocaleString('pt-BR')} kcal`}
        onClick={() => navigate('/controle-diario')}
        className="h-full"
        aria-label="Abrir Controle Diário"
      >
        <div className="mt-3 flex items-center gap-3 max-[359px]:gap-2">
          <div className="relative h-16 w-16 shrink-0 max-[359px]:h-12 max-[359px]:w-12">
            <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
              <circle cx="32" cy="32" r={ringRadius} fill="none" stroke="hsl(var(--bento-glass) / 0.14)" strokeWidth="6" />
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-700"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[13px] font-semibold tabular-nums text-bento-on max-[359px]:text-[11px]">
              <CountUp value={Math.round(consumedPercent)} />%
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[26px] font-semibold leading-none tracking-tight tabular-nums text-bento-on max-[359px]:text-[22px]">
              <CountUp value={remaining} grouped />
            </p>
            <p className="mt-1 whitespace-nowrap text-xs leading-4 text-bento-on/60 max-[359px]:text-[11px]"><span className="max-[359px]:hidden">kcal </span>restantes</p>
          </div>

          <div className="shrink-0 space-y-1 whitespace-nowrap text-right text-xs leading-4 text-bento-on/60 max-[359px]:text-[11px]">
            <p><span className="font-semibold tabular-nums text-bento-on"><CountUp value={data.consumedCalories} grouped /></span> consumidas</p>
            <p><span className="font-semibold tabular-nums text-bento-on"><CountUp value={data.burnedCalories} grouped /></span> queimadas</p>
          </div>
        </div>

        <div className="mt-auto grid grid-cols-3 gap-3 pt-3">
          <MacroMini label="Carbo" current={data.consumedCarbs} goal={data.goalCarbs} percent={carbsPercent} color="bg-amber-400" />
          <MacroMini label="Proteína" current={data.consumedProteins} goal={data.goalProteins} percent={proteinsPercent} color="bg-primary" />
          <MacroMini label="Gordura" current={data.consumedFats} goal={data.goalFats} percent={fatsPercent} color="bg-blue-400" />
        </div>
      </BentoCard>
    );
  }

  return (
    <div
      className="w-full h-full flex flex-col justify-between bg-gradient-to-br from-pink-100 to-pink-200 p-4 rounded-xl cursor-pointer relative overflow-hidden"
      onClick={() => navigate('/controle-diario')}
    >
      <MetricAurora tone="primary" />
      {/* Top row: remaining - ring - consumed */}
      <div className="relative flex items-center justify-between gap-2 flex-1">
        {/* Remaining */}
        <div className={`flex flex-col items-center flex-1 py-2 ${metricTileLight}`}>
          <span className="text-[11px] text-muted-foreground uppercase tracking-wide">Restantes</span>
          <span className="text-xl font-black text-foreground leading-tight"><CountUp value={remaining} /></span>
          <span className="text-[11px] text-muted-foreground">kcal</span>
        </div>

        {/* Circular ring */}
        <div className="relative flex items-center justify-center">
          <svg width={ringSize} height={ringSize} className="-rotate-90">
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={radius}
              fill="none"
              stroke="hsl(var(--muted))"
              strokeWidth={strokeWidth}
            />
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={radius}
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-[11px] font-semibold text-foreground"><CountUp value={data.burnedCalories} /></span>
          </div>
        </div>

        {/* Consumed */}
        <div className={`flex flex-col items-center flex-1 py-2 ${metricTileLight}`}>
          <span className="text-[11px] text-muted-foreground uppercase tracking-wide">Consumidas</span>
          <span className="text-xl font-black text-foreground leading-tight"><CountUp value={data.consumedCalories} /></span>
          <span className="text-[11px] text-muted-foreground">kcal</span>
        </div>
      </div>

      {/* Macro progress bars */}
      <div className={`relative space-y-1.5 mt-2 px-3 py-2 ${metricTileLight}`}>
        <MacroBar label="Carboidratos" current={data.consumedCarbs} goal={data.goalCarbs} percent={carbsPercent} color="bg-amber-400" />
        <MacroBar label="Proteínas" current={data.consumedProteins} goal={data.goalProteins} percent={proteinsPercent} color="bg-rose-400" />
        <MacroBar label="Gorduras" current={data.consumedFats} goal={data.goalFats} percent={fatsPercent} color="bg-blue-400" />
      </div>
    </div>
  );
};

const MacroBar = ({ label, current, goal, percent, color }: { label: string; current: number; goal: number; percent: number; color: string }) => (
  <div className="flex items-center gap-2">
    <span className={`text-[11px] min-w-[5rem] shrink-0 text-muted-foreground`}>{label}</span>
    <div className={`flex-1 h-2 rounded-full overflow-hidden bg-white/80`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ${color}`}
        style={{ width: `${percent}%` }}
      />
    </div>
    <span className={`text-[11px] w-16 text-right text-muted-foreground`}>
      {Math.round(current)}/{goal}g
    </span>
  </div>
);

const MacroMini = ({ label, current, goal, percent, color }: { label: string; current: number; goal: number; percent: number; color: string }) => (
  <div className="min-w-0">
    <div className="flex items-baseline justify-between gap-1 text-[11px] leading-4">
      <span className="truncate text-bento-on/60">{label}</span>
      <span className="shrink-0 tabular-nums text-bento-on/85">
        {Math.round(current)}<span className="max-[359px]:hidden">/{goal}</span>g
      </span>
    </div>
    <div className="mt-1 h-1 overflow-hidden rounded-full bg-bento-glass/15">
      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${percent}%` }} />
    </div>
  </div>
);
