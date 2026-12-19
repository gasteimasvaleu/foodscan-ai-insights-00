import { Edit3, Sparkles } from 'lucide-react';
import { DailyGoal, MealRecord } from '@/pages/DailyControl';
import { CountUp } from '@/components/metrics/MetricShell';
import { DailyControlSection } from '@/components/DailyControlSection';
import { cn } from '@/lib/utils';

interface DailyGoalsProps {
  goals: DailyGoal;
  meals: MealRecord[];
  hydrationTotals?: {
    calories: number;
    carbohydrates: number;
  };
  onEditGoals: () => void;
  onOpenAIWizard?: () => void;
}

export const DailyGoals = ({ goals, meals, hydrationTotals, onEditGoals, onOpenAIWizard }: DailyGoalsProps) => {
  const consumed = meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      carbohydrates: acc.carbohydrates + meal.carbohydrates,
      proteins: acc.proteins + meal.proteins,
      fats: acc.fats + meal.fats,
    }),
    { calories: 0, carbohydrates: 0, proteins: 0, fats: 0 }
  );

  const combinedConsumed = {
    calories: consumed.calories + (hydrationTotals?.calories ?? 0),
    carbohydrates: consumed.carbohydrates + (hydrationTotals?.carbohydrates ?? 0),
    proteins: consumed.proteins,
    fats: consumed.fats,
  };

  const remaining = Math.max(goals.calories - combinedConsumed.calories, 0);
  const caloriePercent = goals.calories > 0 ? Math.min((combinedConsumed.calories / goals.calories) * 100, 100) : 0;
  const macros = [
    { label: 'Carboidratos', shortLabel: 'Carbo', consumed: combinedConsumed.carbohydrates, goal: goals.carbohydrates, color: 'bg-bento-on' },
    { label: 'Proteínas', shortLabel: 'Proteína', consumed: combinedConsumed.proteins, goal: goals.proteins, color: 'bg-bento-on' },
    { label: 'Gorduras', shortLabel: 'Gordura', consumed: combinedConsumed.fats, goal: goals.fats, color: 'bg-bento-on' },
  ];

  return (
    <DailyControlSection
      title="Metas diárias"
      tone="dark"
      aside={<span className="max-w-[150px] truncate text-[11px] text-bento-on/55 sm:max-w-xs">{goals.diet_objective}</span>}
    >
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="whitespace-nowrap text-[26px] font-semibold leading-none tracking-tight tabular-nums text-bento-on max-[359px]:text-[22px]">
            <CountUp value={remaining} grouped />
            <span className="ml-1 text-xs font-normal tracking-normal text-bento-on/60">kcal</span>
          </p>
          <p className="mt-1 text-xs text-bento-on/60">restantes hoje</p>
        </div>
        <p className="shrink-0 text-right text-[11px] leading-4 text-bento-on/60 max-[359px]:text-[10px]">
          <span className="font-semibold tabular-nums text-bento-on"><CountUp value={combinedConsumed.calories} grouped /></span> consumidas
          <br />
          meta {goals.calories.toLocaleString('pt-BR')} kcal
        </p>
      </div>

      <div className="mt-3 h-1 overflow-hidden rounded-full bg-bento-glass/15">
        <div className="h-full rounded-full bg-volt transition-all duration-500" style={{ width: `${caloriePercent}%` }} />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-bento-glass/10 pt-3 max-[359px]:gap-2">
        {macros.map((macro) => {
          const percentage = macro.goal > 0 ? Math.min((macro.consumed / macro.goal) * 100, 100) : 0;
          return (
            <div key={macro.label} className="min-w-0">
              <p className="truncate text-[11px] leading-4 text-bento-on/60">
                <span className="max-[359px]:hidden">{macro.label}</span>
                <span className="min-[360px]:hidden">{macro.shortLabel}</span>
              </p>
              <p className="mt-0.5 whitespace-nowrap text-[11px] tabular-nums text-bento-on/85">
                {Math.round(macro.consumed)}<span className="text-bento-on/50">/{macro.goal} g</span>
              </p>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-bento-glass/15">
                <div className={cn('h-full rounded-full transition-all duration-500', macro.color)} style={{ width: `${percentage}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={onEditGoals}
          className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full bg-bento-glass/15 px-2 text-[11px] font-semibold text-bento-on transition-transform active:scale-95"
        >
          <Edit3 className="h-3.5 w-3.5" />
          Editar
        </button>
        {onOpenAIWizard && (
          <button
            type="button"
            onClick={onOpenAIWizard}
            className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full bg-bento-glass/15 px-2 text-[11px] font-semibold text-bento-on transition-transform active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="whitespace-nowrap">Assistente<span className="max-[359px]:hidden"> de Metas</span></span>
          </button>
        )}
      </div>
    </DailyControlSection>
  );
};
