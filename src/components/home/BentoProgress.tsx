import { cn } from '@/lib/utils';

interface BentoProgressProps {
  /** 0 to 100 */
  value: number;
  label: string;
  className?: string;
  /** Cor dos traços preenchidos. */
  accent?: 'white' | 'volt';
}

const TICKS = 28;
const clamp = (value: number) => Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));

const ariaProgress = (pct: number, label: string) => ({
  role: 'progressbar',
  'aria-label': label,
  'aria-valuemin': 0,
  'aria-valuemax': 100,
  'aria-valuenow': Math.round(pct),
});

/** Barra em traços verticais, como uma régua. */
export const BentoProgress = ({ value, label, className, accent = 'white' }: BentoProgressProps) => {
  const pct = clamp(value);
  const on = pct > 0 ? Math.max(1, Math.round((pct / 100) * TICKS)) : 0;
  return (
    <div {...ariaProgress(pct, label)} className={cn('mt-2.5 flex h-3.5 w-full shrink-0 items-end justify-between', className)}>
      {Array.from({ length: TICKS }, (_, i) => (
        <span
          key={i}
          className={cn(
            'w-[2px] rounded-full transition-colors duration-500',
            i % 9 === 0 ? 'h-full' : 'h-[9px]',
            i >= on ? 'bg-bento-on/30' : accent === 'volt' ? 'bg-volt' : 'bg-bento-on'
          )}
        />
      ))}
    </div>
  );
};

interface BentoGaugeProps extends BentoProgressProps {
  children?: React.ReactNode;
}

const GAUGE_TICKS = 41;

/** Meia-lua em traços com o número no centro. */
export const BentoGauge = ({ value, label, className, children }: BentoGaugeProps) => {
  const pct = clamp(value);
  const on = pct > 0 ? Math.max(1, Math.round((pct / 100) * GAUGE_TICKS)) : 0;
  return (
    <div {...ariaProgress(pct, label)} className={cn('relative', className)}>
      <svg viewBox="0 0 200 106" className="block w-full" aria-hidden>
        {Array.from({ length: GAUGE_TICKS }, (_, i) => {
          const angle = Math.PI * (1 - i / (GAUGE_TICKS - 1));
          const inner = i % 10 === 0 ? 76 : 82;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          return (
            <line
              key={i}
              x1={100 + inner * cos}
              y1={101 - inner * sin}
              x2={100 + 96 * cos}
              y2={101 - 96 * sin}
              stroke={i < on ? 'hsl(var(--volt))' : 'hsl(var(--bento-on-color))'}
              strokeOpacity={i < on ? 1 : 0.3}
              strokeWidth="2.6"
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          );
        })}
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">{children}</div>
    </div>
  );
};
