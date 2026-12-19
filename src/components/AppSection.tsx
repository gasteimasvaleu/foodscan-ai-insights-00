import { motion, useReducedMotion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';
import { useId } from 'react';
import { cn } from '@/lib/utils';

const toneClasses = {
  light: 'glass-panel text-card-foreground',
  dark: 'glow-card glow-pink text-bento-on',
  blue: 'glow-card glow-blue text-bento-on',
  violet: 'glow-card glow-violet text-bento-on',
};

interface AppSectionProps extends Omit<HTMLMotionProps<'section'>, 'title' | 'children'> {
  title: string;
  children?: ReactNode;
  aside?: ReactNode;
  tone?: keyof typeof toneClasses;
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
  const colored = tone !== 'light';

  return (
    <motion.section
      aria-labelledby={titleId}
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className={cn(
        'w-full rounded-[28px] p-4',
        toneClasses[tone],
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center justify-between gap-2">
        <h2 id={titleId} className={cn('min-w-0 truncate text-[11px] font-semibold uppercase leading-4 tracking-[0.06em]', colored ? 'text-bento-on/90' : 'text-foreground/80')}>
          {title}
        </h2>
        {aside != null && <div className="flex shrink-0 items-center gap-1">{aside}</div>}
      </div>
      <div className={cn('mt-3', contentClassName)}>{children}</div>
    </motion.section>
  );
};
