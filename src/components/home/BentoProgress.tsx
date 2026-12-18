import { cn } from '@/lib/utils';
import { bentoAccent, type BentoAccent } from './BentoCard';

interface BentoProgressProps {
  /** 0 to 100 */
  value: number;
  accent?: BentoAccent;
  label: string;
}

export const BentoProgress = ({ value, accent = 'primary', label }: BentoProgressProps) => {
  const pct = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className="mt-2.5 h-1.5 w-full shrink-0 overflow-hidden rounded-full bg-muted"
    >
      <div className={cn('h-full rounded-full transition-[width] duration-700 ease-out', bentoAccent[accent].bar)} style={{ width: `${pct}%` }} />
    </div>
  );
};
