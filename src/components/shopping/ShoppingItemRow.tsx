import { Trash2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import type { ShoppingListItem } from '@/hooks/useShoppingLists';

interface ShoppingItemRowProps { item: ShoppingListItem; onToggle: (value: boolean) => void; onDelete: () => void; }
const formatQty = (q: number) => Number.isInteger(q) ? String(q) : q.toFixed(2).replace(/\.?0+$/, '');

export const ShoppingItemRow = ({ item, onToggle, onDelete }: ShoppingItemRowProps) => (
  <div className={cn('flex min-h-14 items-center gap-3 py-2.5', item.is_purchased && 'opacity-55')}>
    <Checkbox checked={item.is_purchased} onCheckedChange={v => onToggle(Boolean(v))} aria-label={`Marcar ${item.name} como comprado`} className="h-5 w-5 rounded-full border-primary data-[state=checked]:border-primary data-[state=checked]:bg-primary" />
    <div className="min-w-0 flex-1"><p className={cn('truncate text-sm text-foreground', item.is_purchased && 'line-through')}>{item.name}</p><p className="mt-0.5 text-xs text-muted-foreground">{formatQty(item.quantity)} {item.unit}</p></div>
    <button type="button" onClick={onDelete} aria-label={`Remover ${item.name}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
  </div>
);
