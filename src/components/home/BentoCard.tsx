import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Cor do cartão: cada métrica tem a sua. `glass` é o painel neutro. */
export type BentoTone = 'glass' | 'pink' | 'blue' | 'violet' | 'lime' | 'graph';
export type BentoSize = 'sm' | 'wide';

const toneClasses: Record<BentoTone, string> = {
  glass: 'glass-panel',
  pink: 'glow-card glow-pink',
  blue: 'glow-card glow-blue',
  violet: 'glow-card glow-violet',
  lime: 'glow-card glow-lime',
  graph: 'glow-card glow-graph',
};

const sizeClasses: Record<BentoSize, string> = {
  sm: 'h-[172px] p-4 max-[359px]:p-3',
  wide: 'min-h-[172px] p-4',
};

interface BentoCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: string;
  aside?: ReactNode;
  footer?: ReactNode;
  tone?: BentoTone;
  size?: BentoSize;
}

/** Single skeleton for every Home metric: title, content, optional action row. */
export const BentoCard = ({
  title,
  aside,
  footer,
  tone = 'glass',
  size = 'sm',
  className,
  children,
  onClick,
  ...props
}: BentoCardProps) => (
  <div
    onClick={onClick}
    className={cn(
      'relative flex w-full flex-col overflow-hidden rounded-[28px] text-bento-on',
      onClick && 'cursor-pointer transition-transform duration-200 active:scale-[0.98]',
      toneClasses[tone],
      sizeClasses[size],
      className
    )}
    {...props}
  >
    <div className="flex items-center justify-between gap-2">
      <p className="min-w-0 truncate text-[11px] font-semibold uppercase leading-4 tracking-[0.06em] text-bento-on/90">{title}</p>
      {aside !== undefined && aside !== null && (
        <span className="shrink-0 text-[11px] font-medium leading-4 tabular-nums text-bento-on/80">{aside}</span>
      )}
    </div>
    {children}
    {footer && <div className="mt-auto flex items-center gap-1.5 pt-2">{footer}</div>}
  </div>
);

export const BentoValue = ({ children, unit, className }: { children: ReactNode; unit?: ReactNode; className?: string }) => (
  <p className={cn('mt-2 flex shrink-0 items-baseline gap-1 whitespace-nowrap text-[30px] font-extralight leading-none tracking-[-0.04em] tabular-nums text-bento-on max-[359px]:text-[26px]', className)}>
    {children}
    {unit && <span className="text-xs font-normal tracking-normal text-bento-on/70">{unit}</span>}
  </p>
);

export const BentoSupport = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn('mt-1 shrink-0 truncate text-xs leading-4 text-bento-on/70 max-[359px]:text-[11px]', className)}>{children}</p>
);

export const BentoAction = ({ className, type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type={type}
    className={cn(
      'glow-chip h-8 min-w-0 flex-1 rounded-full px-1 text-[11px] font-semibold tabular-nums transition-transform active:scale-95 disabled:opacity-50',
      className
    )}
    {...props}
  />
);

export const BentoSkeleton = () => (
  <div className="mt-3 animate-pulse space-y-2" aria-hidden>
    <div className="h-6 w-20 rounded-full bg-bento-glass/15" />
    <div className="h-3 w-24 rounded-full bg-bento-glass/15" />
  </div>
);
