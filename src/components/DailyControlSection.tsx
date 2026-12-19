import { HTMLAttributes, ReactNode, useId } from 'react';
import { cn } from '@/lib/utils';

const toneClasses = {
  light: 'glass-panel text-card-foreground',
  dark: 'glow-card glow-pink text-bento-on',
  blue: 'glow-card glow-blue text-bento-on',
  violet: 'glow-card glow-violet text-bento-on',
};

interface DailyControlSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: string;
  aside?: ReactNode;
  tone?: keyof typeof toneClasses;
}

export const DailyControlSection = ({
  title,
  aside,
  tone = 'light',
  className,
  children,
  ...props
}: DailyControlSectionProps) => {
  const titleId = useId();
  const colored = tone !== 'light';

  return (
    <section
      aria-labelledby={titleId}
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
        {aside !== undefined && aside !== null && <div className="flex shrink-0 items-center gap-1">{aside}</div>}
      </div>
      {children}
    </section>
  );
};
