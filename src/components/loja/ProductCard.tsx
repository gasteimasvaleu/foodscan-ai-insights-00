import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { openExternalUrl } from '@/lib/openExternal';
import { ProductDetailsModal } from './ProductDetailsModal';

export interface AffiliateProduct {
  id: string;
  name: string;
  description: string | null;
  image_url: string;
  affiliate_url: string;
  price: number | null;
  category: string;
  subcategory: string | null;
  created_at: string;
}

interface ProductCardProps { product: AffiliateProduct; className?: string; }
const formatPrice = (price: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);

export const ProductCard = ({ product, className = '' }: ProductCardProps) => {
  const [detailsOpen, setDetailsOpen] = useState(false);
  return (
    <>
      <article className={`flex h-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-card shadow-bento ${className}`}>
        <button type="button" onClick={() => setDetailsOpen(true)} aria-label={`Ver detalhes de ${product.name}`} className="block aspect-square w-full overflow-hidden bg-muted focus:outline-none focus:ring-2 focus:ring-primary/40">
          <img src={product.image_url} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-200 active:scale-[0.98]" />
        </button>
        <div className="flex flex-1 flex-col gap-1.5 p-3">
          <button type="button" onClick={() => setDetailsOpen(true)} className="min-h-8 text-left text-[13px] font-medium leading-4 text-foreground"><span className="line-clamp-2">{product.name}</span></button>
          {product.price != null && <p className="text-sm font-semibold text-primary">{formatPrice(Number(product.price))}</p>}
          <Button onClick={() => openExternalUrl(product.affiliate_url)} size="sm" className="mt-auto h-9 rounded-full px-2 text-xs"><ShoppingBag className="h-3.5 w-3.5" />Comprar</Button>
        </div>
      </article>
      <ProductDetailsModal product={product} open={detailsOpen} onOpenChange={setDetailsOpen} />
    </>
  );
};
