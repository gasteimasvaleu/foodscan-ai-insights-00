import { HTMLAttributes, ReactNode, useId } from 'react';
import { cn } from '@/lib/utils';

interface DailyControlSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: string;
  aside?: ReactNode;
  tone?: 'light' | 'dark';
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
  const dark = tone === 'dark';

  return (
    <section
      aria-labelledby={titleId}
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
        <h2 id={titleId} className={cn('min-w-0 truncate text-[13px] leading-[18px]', dark ? 'text-bento-on/70' : 'text-primary')}>
          {title}
        </h2>
        {aside !== undefined && aside !== null && <div className="flex shrink-0 items-center gap-1">{aside}</div>}
      </div>
      {children}
    </section>
  );
};
