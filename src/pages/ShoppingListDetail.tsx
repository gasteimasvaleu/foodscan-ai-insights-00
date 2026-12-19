import { GlassIcon } from "@/components/GlassIcon";
import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Share2, Eraser, Pencil, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';
import { useShoppingListDetail, useShoppingLists } from '@/hooks/useShoppingLists';
import { SHOPPING_CATEGORIES } from '@/data/shoppingCategories';
import { ShoppingItemRow } from '@/components/shopping/ShoppingItemRow';
import { AddItemModal } from '@/components/shopping/AddItemModal';
import { CreateListModal } from '@/components/shopping/CreateListModal';
import { ParseItemsCard } from '@/components/shopping/ParseItemsCard';
import { CostEstimateCard } from '@/components/shopping/CostEstimateCard';
import { buildShoppingListMessage } from '@/lib/shoppingShare';
import { openExternalUrl } from '@/lib/openExternal';
import { toast } from 'sonner';

const ShoppingListDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { list, items, loading, addItem, addItemsBulk, togglePurchased, deleteItem, clearPurchased } = useShoppingListDetail(id);
  const { renameList } = useShoppingLists();
  const [addOpen, setAddOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof items>();
    for (const item of items) {
      const key = item.category || 'outros';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(item);
    }
    for (const arr of map.values()) arr.sort((a, b) => a.is_purchased === b.is_purchased ? a.name.localeCompare(b.name, 'pt-BR') : a.is_purchased ? 1 : -1);
    return SHOPPING_CATEGORIES.map(c => ({ category: c, items: map.get(c.key) ?? [] })).filter(g => g.items.length > 0);
  }, [items]);

  const total = items.length;
  const purchased = items.filter(i => i.is_purchased).length;
  const handleShare = async () => {
    if (!list) return;
    if (items.length === 0) { toast.info('Adicione itens antes de compartilhar'); return; }
    await openExternalUrl(`https://wa.me/?text=${encodeURIComponent(buildShoppingListMessage(list.name, items))}`);
  };
  const handleRename = async (newName: string) => { if (id) await renameList(id, newName); };

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-background pt-[calc(env(safe-area-inset-top)+4rem)]"><Navbar /><p className="text-sm text-muted-foreground">Carregando...</p></div>;
  if (!list) return <div className="min-h-screen bg-background px-[13px] pt-[calc(env(safe-area-inset-top)+4rem)]"><Navbar /><div className="mx-auto max-w-4xl rounded-3xl border border-border/60 bg-card p-4 text-center shadow-bento"><ShoppingCart className="mx-auto h-7 w-7 text-primary/40" /><p className="mt-3 text-sm text-foreground">Lista não encontrada</p><Button onClick={() => navigate('/lista-de-compras')} className="mt-4 h-10 rounded-full">Voltar</Button></div></div>;

  return (
    <div className="min-h-screen bg-background pb-28 pt-[calc(env(safe-area-inset-top)+4rem)]">
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-3 px-[13px] pb-4">
        <header className="flex min-h-12 items-center gap-2 rounded-2xl border border-primary/10 bg-card px-2.5 py-2 shadow-bento">
          <button type="button" onClick={() => navigate('/lista-de-compras')} aria-label="Voltar para listas" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-primary"><ArrowLeft className="h-5 w-5" /></button>
          <div className="min-w-0 flex-1"><h1 className="truncate text-lg font-semibold leading-6 text-primary">{list.name}</h1><p className="mt-0.5 text-xs text-muted-foreground">{total === 0 ? 'Nenhum item' : `${purchased} de ${total} comprados`}</p></div>
          <button type="button" onClick={() => setRenameOpen(true)} aria-label="Renomear lista" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-primary"><Pencil className="h-4 w-4" /></button>
        </header>

        <div className="flex gap-2">
          <Button onClick={() => setAddOpen(true)} className="h-10 flex-1 rounded-full text-sm"><Plus className="h-4 w-4" />Adicionar item</Button>
          <Button onClick={handleShare} variant="outline" className="h-10 rounded-full px-3 text-xs"><Share2 className="h-4 w-4" />WhatsApp</Button>
          {purchased > 0 && <Button onClick={clearPurchased} variant="outline" className="h-10 w-10 rounded-full p-0" aria-label="Limpar comprados"><Eraser className="h-4 w-4" /></Button>}
        </div>

        <ParseItemsCard onItemsParsed={items => addItemsBulk(items)} />
        {items.length > 0 && id && <CostEstimateCard listId={id} items={items} />}

        {grouped.length === 0 ? (
          <div className="rounded-3xl border border-border/60 bg-card px-4 py-8 text-center shadow-bento"><ShoppingCart className="mx-auto h-7 w-7 text-primary/40" /><p className="mt-3 text-sm text-foreground">Lista vazia</p><p className="mt-1 text-xs text-muted-foreground">Toque em “Adicionar item” para começar.</p></div>
        ) : <div className="space-y-2.5">{grouped.map(({ category, items: catItems }) => (
          <section key={category.key} className="rounded-3xl border border-border/60 bg-card px-4 py-3 shadow-bento" aria-labelledby={`category-${category.key}`}>
            <div className="flex items-center gap-2 border-b border-border/60 pb-2.5"><GlassIcon name={category.icon} className="-my-1 size-8" /><h2 id={`category-${category.key}`} className="text-[13px] font-normal text-primary">{category.label}</h2><span className="ml-auto text-[11px] text-muted-foreground">{catItems.filter(i => i.is_purchased).length}/{catItems.length}</span></div>
            <div className="divide-y divide-border/60">{catItems.map(item => <ShoppingItemRow key={item.id} item={item} onToggle={v => togglePurchased(item.id, v)} onDelete={() => deleteItem(item.id)} />)}</div>
          </section>
        ))}</div>}
      </main>
      <AddItemModal open={addOpen} onOpenChange={setAddOpen} onAdd={addItem} />
      <CreateListModal open={renameOpen} onOpenChange={setRenameOpen} onCreate={handleRename} initialName={list.name} title="Renomear lista" ctaLabel="Salvar" />
    </div>
  );
};

export default ShoppingListDetailPage;
