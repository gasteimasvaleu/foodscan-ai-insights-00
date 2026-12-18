import { AppPageHeader } from '@/components/AppPageHeader';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';
import { useShoppingLists } from '@/hooks/useShoppingLists';
import { ShoppingListCard } from '@/components/shopping/ShoppingListCard';
import { CreateListModal } from '@/components/shopping/CreateListModal';

const ShoppingListPage = () => {
  const navigate = useNavigate();
  const { lists, loading, createList, deleteList } = useShoppingLists();
  const [createOpen, setCreateOpen] = useState(false);
  const handleCreate = async (name: string) => { const created = await createList(name); if (created) navigate(`/lista-de-compras/${created.id}`); };

  return (
    <div className="min-h-screen bg-background pb-28">
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-3 px-[13px] pb-4 pt-[calc(env(safe-area-inset-top)+4rem)]">
        <AppPageHeader title="Lista de Compras" icon={ShoppingCart} />
        <Button onClick={() => setCreateOpen(true)} className="h-10 w-full rounded-full text-sm"><Plus className="h-4 w-4" />Nova lista</Button>
        {loading ? <div className="rounded-3xl border border-border/60 bg-card py-10 text-center text-sm text-muted-foreground shadow-bento">Carregando...</div> : lists.length === 0 ? (
          <div className="rounded-3xl border border-border/60 bg-card px-5 py-10 text-center shadow-bento"><ShoppingCart className="mx-auto h-9 w-9 text-primary/40" /><p className="mt-3 text-sm text-foreground">Você ainda não tem listas</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Crie sua primeira lista para organizar suas compras.</p></div>
        ) : <div className="space-y-2.5">{lists.map(l => <ShoppingListCard key={l.id} list={l} onOpen={() => navigate(`/lista-de-compras/${l.id}`)} onDelete={() => deleteList(l.id)} />)}</div>}
      </main>
      <CreateListModal open={createOpen} onOpenChange={setCreateOpen} onCreate={handleCreate} />
    </div>
  );
};

export default ShoppingListPage;
