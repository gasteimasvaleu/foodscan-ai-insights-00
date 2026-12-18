import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type BentoTone = 'light' | 'dark' | 'pink' | 'hydration' | 'fasting';

export const bentoBaseClasses = 'relative overflow-hidden rounded-3xl border shadow-bento transition-shadow duration-300';

export const bentoToneClasses: Record<BentoTone, string> = {
  light: 'bg-bento-light-gradient border-bento-glass/80 text-foreground',
  dark: 'bg-bento-dark-gradient border-bento-glass/10 text-bento-dark-foreground',
  pink: 'bg-bento-pink-gradient border-bento-glass/20 text-bento-on',
  hydration: 'bg-bento-hydration-gradient border-bento-glass/20 text-bento-on',
  fasting: 'bg-bento-fasting-gradient border-bento-glass/20 text-bento-on',
};

interface BentoCardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: BentoTone;
  children: ReactNode;
}

export const BentoCard = ({ tone = 'light', className, children, ...props }: BentoCardProps) => (
  <div className={cn(bentoBaseClasses, bentoToneClasses[tone], className)} {...props}>
    {children}
  </div>
);
