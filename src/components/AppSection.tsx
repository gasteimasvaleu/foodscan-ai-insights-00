import { motion, useReducedMotion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';
import { useId } from 'react';
import { cn } from '@/lib/utils';

interface AppSectionProps extends Omit<HTMLMotionProps<'section'>, 'title' | 'children'> {
  title: string;
  children?: ReactNode;
  aside?: ReactNode;
  tone?: 'light' | 'dark';
  contentClassName?: string;
}

export const AppSection = ({
  title,
  aside,
  tone = 'light',
  className,
  contentClassName,
  children,
  ...props
}: AppSectionProps) => {
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const dark = tone === 'dark';

  return (
    <motion.section
      aria-labelledby={titleId}
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className={cn(
        'w-full rounded-3xl border p-4 shadow-bento',
        dark
          ? 'border-bento-glass/10 bg-bento-dark-gradient text-bento-on'
          : 'border-border/60 bg-card text-card-foreground',
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center justify-between gap-2">
        <h2 id={titleId} className={cn('min-w-0 truncate text-[13px] font-normal leading-[18px]', dark ? 'text-bento-on/70' : 'text-primary')}>
          {title}
        </h2>
        {aside != null && <div className="flex shrink-0 items-center gap-1">{aside}</div>}
      </div>
      <div className={cn('mt-3', contentClassName)}>{children}</div>
    </motion.section>
  );
};
