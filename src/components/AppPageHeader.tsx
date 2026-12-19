import { motion, useReducedMotion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { PageIcon, type PageIconName } from '@/components/PageIcon';
import { cn } from '@/lib/utils';

interface AppPageHeaderProps {
  title: string;
  /** Nome da imagem em public/icones ou, se a página não tiver uma, um ícone do lucide. */
  icon: PageIconName | LucideIcon;
  description?: string;
  aside?: ReactNode;
  className?: string;
}

export const AppPageHeader = ({ title, icon: Icon, description, aside, className }: AppPageHeaderProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.header
      initial={reduceMotion ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className={cn(
        'flex min-h-12 items-center gap-3 glass-panel rounded-3xl px-3.5 py-2.5 text-card-foreground',
        className
      )}
    >
      {typeof Icon === 'string' ? (
        <PageIcon name={Icon} />
      ) : (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-[#FF7DBE]">
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-semibold leading-6 text-foreground">{title}</h1>
        {description && <p className="mt-0.5 truncate text-xs text-muted-foreground">{description}</p>}
      </div>
      {aside && <div className="flex shrink-0 items-center gap-1.5">{aside}</div>}
    </motion.header>
  );
};
