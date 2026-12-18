import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { AppSection } from '@/components/AppSection';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ParseItemsCardProps { onItemsParsed: (items: Array<{ name: string; quantity: number; unit: string; category: string }>) => Promise<number> | number; }

export const ParseItemsCard = ({ onItemsParsed }: ParseItemsCardProps) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const handleSubmit = async () => {
    const value = text.trim();
    if (!value) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('shopping-parse-items', { body: { text: value } });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const items = data?.items ?? [];
      if (items.length === 0) { toast.info('Nenhum item identificado. Tente reformular.'); return; }
      const count = await onItemsParsed(items);
      if (count > 0) { toast.success(`${count} ${count === 1 ? 'item adicionado' : 'itens adicionados'}`); setText(''); }
    } catch (err: any) { console.error('[ParseItemsCard] error:', err); toast.error(err?.message || 'Erro ao organizar lista'); } finally { setLoading(false); }
  };

  return (
    <AppSection title="Adicionar vários itens">
      <p className="mb-2.5 text-xs leading-5 text-muted-foreground">Digite tudo de uma vez. A IA organiza por categoria e unidade.</p>
      <Textarea value={text} onChange={e => setText(e.target.value)} placeholder="Ex: 2kg arroz, leite, 6 bananas e detergente" rows={3} maxLength={1000} className="mb-2.5 resize-none rounded-2xl text-base" />
      <Button onClick={handleSubmit} disabled={!text.trim() || loading} className="h-10 w-full rounded-full text-xs">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}{loading ? 'Organizando...' : 'Organizar lista'}</Button>
    </AppSection>
  );
};
