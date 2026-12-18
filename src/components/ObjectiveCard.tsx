import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ObjectiveProgress, OBJECTIVE_CATALOG, ObjectiveKey } from '@/hooks/useObjectives';
import { Button } from '@/components/ui/button';
import { BentoProgress } from '@/components/home/BentoProgress';
import { Trash2, Cookie, Pizza, Candy, ShieldCheck, Apple, Dumbbell, Leaf, ChefHat, CheckCircle2, Circle } from 'lucide-react';

const ICON_MAP: Record<string, React.ElementType> = { Cookie, Pizza, Candy, ShieldCheck, Apple, Dumbbell, Leaf, ChefHat };

interface ObjectiveCardProps {
  data: ObjectiveProgress;
  onRemove: (id: string) => void;
}

export const ObjectiveCard: React.FC<ObjectiveCardProps> = ({ data, onRemove }) => {
  const reduceMotion = useReducedMotion();
  const catalog = OBJECTIVE_CATALOG[data.objective.objective_key as ObjectiveKey];
  const IconComponent = catalog ? ICON_MAP[catalog.icon] : Cookie;
  const isPositive = ['no_overeating', 'healthy_eating', 'start_exercising', 'home_cooking'].includes(data.objective.objective_key);
  const progressPercent = data.targetValue > 0 ? Math.min((data.currentValue / data.targetValue) * 100, 100) : 0;
  const unitLabel = data.objective.target_unit === 'per_week' ? '/semana' : '/dia';

  return (
    <motion.article
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
      transition={{ duration: 0.18 }}
      className="rounded-3xl border border-border/60 bg-card p-4 shadow-bento"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {IconComponent && <IconComponent className="h-[18px] w-[18px]" />}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[13px] font-normal leading-[18px] text-primary">{data.label}</h3>
          <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted-foreground">{data.description}</p>
        </div>
        <Button variant="ghost" size="icon" aria-label={`Remover ${data.label}`} className="-mr-2 -mt-2 h-10 w-10 shrink-0 rounded-full text-muted-foreground hover:text-destructive" onClick={() => onRemove(data.objective.id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
        <span className="text-sm font-medium text-foreground">
          {isPositive ? `${data.currentValue}/${data.targetValue} dias` : `${data.currentValue}/${data.targetValue} vezes`}
          <span className="ml-1 text-xs font-normal text-muted-foreground">{unitLabel}</span>
        </span>
        <span className={`flex items-center gap-1 text-[11px] ${data.isWithinGoal ? 'text-primary' : 'text-muted-foreground'}`}>
          {data.isWithinGoal ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
          {data.isWithinGoal ? 'Meta cumprida' : 'Em andamento'}
        </span>
      </div>
      <BentoProgress value={progressPercent} label={`Progresso de ${data.label}`} />
    </motion.article>
  );
};
