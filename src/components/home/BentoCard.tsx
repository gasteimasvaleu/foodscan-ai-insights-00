import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type BentoTone = 'light' | 'dark';
export type BentoSize = 'sm' | 'wide';
export type BentoAccent = 'primary' | 'water' | 'fasting' | 'inverse';

/** One accent per metric: colour lives only in the title, the bar and the actions. */
export const bentoAccent: Record<BentoAccent, { text: string; bar: string; soft: string }> = {
  primary: { text: 'text-primary', bar: 'bg-primary', soft: 'bg-primary/10 text-primary' },
  water: { text: 'text-metric-water', bar: 'bg-metric-water', soft: 'bg-metric-water/10 text-metric-water' },
  fasting: { text: 'text-metric-fasting', bar: 'bg-metric-fasting', soft: 'bg-metric-fasting/10 text-metric-fasting' },
  inverse: { text: 'text-bento-on/70', bar: 'bg-bento-on', soft: 'bg-bento-glass/15 text-bento-on' },
};

const toneClasses: Record<BentoTone, string> = {
  light: 'bg-card border-border/60 text-foreground',
  dark: 'bg-bento-dark-gradient border-bento-glass/10 text-bento-on',
};

const sizeClasses: Record<BentoSize, string> = {
  sm: 'h-[156px] p-3.5 max-[359px]:p-3',
  wide: 'min-h-[132px] p-4',
};

interface BentoCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: string;
  aside?: ReactNode;
  footer?: ReactNode;
  tone?: BentoTone;
  size?: BentoSize;
  accent?: BentoAccent;
}

/** Single skeleton for every Home metric: title, content, optional action row. */
export const BentoCard = ({
  title,
  aside,
  footer,
  tone = 'light',
  size = 'sm',
  accent = 'primary',
  className,
  children,
  onClick,
  ...props
}: BentoCardProps) => {
  const dark = tone === 'dark';
  return (
    <div
      onClick={onClick}
      className={cn(
        'relative flex w-full flex-col overflow-hidden rounded-3xl border shadow-bento',
        onClick && 'cursor-pointer',
        toneClasses[tone],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={cn('min-w-0 truncate text-[13px] leading-[18px]', dark ? 'text-bento-on/70' : bentoAccent[accent].text)}>
          {title}
        </p>
        {aside !== undefined && aside !== null && (
          <span className={cn('shrink-0 text-[11px] leading-[18px] tabular-nums', dark ? 'text-bento-on/55' : 'text-muted-foreground')}>
            {aside}
          </span>
        )}
      </div>
      {children}
      {footer && <div className="mt-auto flex items-center gap-1.5 pt-2">{footer}</div>}
    </div>
  );
};

export const BentoValue = ({ children, unit, className }: { children: ReactNode; unit?: ReactNode; className?: string }) => (
  <p className={cn('mt-1.5 flex shrink-0 items-baseline gap-1 whitespace-nowrap text-[22px] font-semibold leading-none tracking-tight tabular-nums text-foreground', className)}>
    {children}
    {unit && <span className="text-xs font-normal tracking-normal text-muted-foreground">{unit}</span>}
  </p>
);

export const BentoSupport = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn('mt-1 shrink-0 truncate text-xs leading-4 text-muted-foreground max-[359px]:text-[11px]', className)}>{children}</p>
);

interface BentoActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  accent?: BentoAccent;
}

export const BentoAction = ({ accent = 'primary', className, type = 'button', ...props }: BentoActionProps) => (
  <button
    type={type}
    className={cn(
      'h-8 min-w-0 flex-1 rounded-full px-1 text-[11px] font-semibold tabular-nums transition-transform active:scale-95 disabled:opacity-50',
      bentoAccent[accent].soft,
      className
    )}
    {...props}
  />
);

export const BentoSkeleton = ({ dark = false }: { dark?: boolean }) => {
  const block = dark ? 'bg-bento-glass/15' : 'bg-muted';
  return (
    <div className="mt-2 animate-pulse space-y-2" aria-hidden>
      <div className={cn('h-5 w-20 rounded-full', block)} />
      <div className={cn('h-3 w-24 rounded-full', block)} />
    </div>
  );
};
