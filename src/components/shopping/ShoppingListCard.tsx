import { ChevronRight, Trash2, ShoppingBasket, CheckCircle2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { BentoProgress } from '@/components/home/BentoProgress';
import type { ShoppingList } from '@/hooks/useShoppingLists';

interface ShoppingListCardProps { list: ShoppingList; itemsTotal?: number; itemsPurchased?: number; onOpen: () => void; onDelete: () => void; }

export const ShoppingListCard = ({ list, itemsTotal, itemsPurchased, onOpen, onDelete }: ShoppingListCardProps) => {
  const total = itemsTotal ?? 0;
  const purchased = itemsPurchased ?? 0;
  const percent = total > 0 ? Math.round((purchased / total) * 100) : 0;
  const isComplete = total > 0 && purchased === total;

  return (
    <article className="flex items-center rounded-3xl border border-border/60 bg-card p-3.5 shadow-bento">
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3 text-left transition-transform active:scale-[0.99]">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">{isComplete ? <CheckCircle2 className="h-5 w-5" /> : <ShoppingBasket className="h-5 w-5" />}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2"><h2 className="truncate text-sm font-medium text-foreground">{list.name}</h2>{typeof itemsTotal === 'number' && total > 0 && <span className="shrink-0 text-[11px] text-primary">{percent}%</span>}</div>
          {typeof itemsTotal === 'number' && <><p className="mt-0.5 text-xs text-muted-foreground">{total === 0 ? 'Nenhum item' : isComplete ? 'Tudo comprado' : `${purchased} de ${total} comprados`}</p>{total > 0 && <BentoProgress value={percent} label={`Progresso de ${list.name}`} />}</>}
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      </button>
      <AlertDialog>
        <AlertDialogTrigger asChild><button type="button" aria-label={`Excluir ${list.name}`} className="ml-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-4 w-4" /></button></AlertDialogTrigger>
        <AlertDialogContent className="rounded-3xl border-2 border-primary bg-white/80 backdrop-blur-md"><AlertDialogHeader><AlertDialogTitle>Excluir lista?</AlertDialogTitle><AlertDialogDescription>A lista “{list.name}” e todos os seus itens serão removidos. Essa ação não pode ser desfeita.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel className="rounded-full">Cancelar</AlertDialogCancel><AlertDialogAction onClick={onDelete} className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90">Excluir</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </article>
  );
};
