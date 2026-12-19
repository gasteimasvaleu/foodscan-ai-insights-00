import * as React from "react";
import { ChevronsUpDown, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Superfície de vidro comum a todo botão que abre uma lista (PickerButton, SelectTrigger, datas). */
export const pickerSurface =
  "group/picker flex h-10 w-full min-w-0 items-center justify-between gap-2.5 rounded-2xl border border-white/[0.12] bg-gradient-to-b from-white/[0.13] to-white/[0.04] pl-3.5 pr-2 text-left text-sm font-medium text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_8px_18px_-12px_rgba(0,0,0,0.7)] transition-[transform,border-color] duration-200 active:scale-[0.985] aria-expanded:border-primary/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 disabled:pointer-events-none disabled:opacity-50";

/** Selo redondo à direita, que acende em rosa enquanto a lista está aberta. */
export const PickerIndicator = ({ icon: Icon = ChevronsUpDown }: { icon?: LucideIcon }) => (
  <span
    aria-hidden
    className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/[0.10] text-primary transition-colors duration-200 group-aria-expanded/picker:bg-primary group-aria-expanded/picker:text-primary-foreground"
  >
    <Icon className="size-3.5" />
  </span>
);

interface PickerButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Ícone à esquerda; omitir quando dois botões dividem a linha. */
  icon?: LucideIcon;
  indicator?: LucideIcon;
  /** Nada escolhido ainda: o texto vira dica. */
  empty?: boolean;
  open?: boolean;
}

export const PickerButton = React.forwardRef<HTMLButtonElement, PickerButtonProps>(
  ({ icon: Icon, indicator, empty, open, className, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      {...props}
      className={cn(pickerSurface, Icon && "pl-1.5", className)}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        {Icon && (
          <span
            aria-hidden
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-[10px]",
              empty ? "bg-white/[0.08] text-muted-foreground" : "bg-primary/20 text-primary",
            )}
          >
            <Icon className="size-4" />
          </span>
        )}
        <span className={cn("truncate", empty && "font-normal text-muted-foreground")}>{children}</span>
      </span>
      <PickerIndicator icon={indicator} />
    </button>
  ),
);
PickerButton.displayName = "PickerButton";
