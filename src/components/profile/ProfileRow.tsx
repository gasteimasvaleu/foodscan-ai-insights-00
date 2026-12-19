import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProfileRowProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** Linha de atalho do Perfil: ícone, título e descrição na escala da Home. */
export const ProfileRow = forwardRef<HTMLButtonElement, ProfileRowProps>(
  ({ icon: Icon, title, description, className, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      className={cn('flex w-full items-center gap-3 rounded-2xl bg-white/[0.06] px-3 py-2.5 text-left transition-transform active:scale-[0.98]', className)}
      {...props}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-[#FF7DBE]">
        <Icon className="size-[18px]" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-foreground">{title}</span>
        <span className="block truncate text-xs text-muted-foreground">{description}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  )
);
ProfileRow.displayName = 'ProfileRow';
