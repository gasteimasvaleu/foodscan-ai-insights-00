import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Users, Crown, ChevronRight, ChevronDown } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { AppPageHeader } from '@/components/AppPageHeader';
import { AppSection } from '@/components/AppSection';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerFooter } from '@/components/ui/drawer';
import { WheelPicker } from '@/components/ui/wheel-picker';
import { useVenues, VENUE_CATEGORIES, type VenueCategory } from '@/hooks/useVenues';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

const ALL_VALUE = '__all__';

const ToAqui = () => {
  const navigate = useNavigate();
  const { user, subscriptionStatus } = useAuth();
  const isPro = subscriptionStatus?.subscribed;
  const [isAdmin, setIsAdmin] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<VenueCategory | null>(null);
  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);
  const [pendingCategory, setPendingCategory] = useState<string>(ALL_VALUE);
  const { data: venues = [], isLoading } = useVenues({ search, category });

  useEffect(() => {
    if (!user) { setIsAdmin(false); return; }
    supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' }).then(({ data }) => setIsAdmin(!!data));
  }, [user?.id]);

  const canManage = isPro || isAdmin;
  const currentCat = VENUE_CATEGORIES.find(c => c.value === category);
  const currentLabel = currentCat ? `${currentCat.emoji} ${currentCat.label}` : 'Todas as categorias';

  return (
    <div className="min-h-screen bg-background pb-28">
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-3 px-[13px] pb-4 pt-[calc(env(safe-area-inset-top)+4rem)]">
        <AppPageHeader title="Tô Aqui" icon={MapPin} />

        <button
          type="button"
          onClick={() => navigate(canManage ? '/to-aqui/owner' : '/assinar?reason=to_aqui_owner_upsell')}
          className="flex w-full items-center gap-3 rounded-3xl border border-border/60 bg-card p-3.5 text-left shadow-bento transition-transform duration-200 active:scale-[0.99]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Crown className="h-5 w-5" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-foreground">{canManage ? 'Meus locais' : 'Divulgue seu bar, restaurante ou festa'}</span>
            <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{canManage ? 'Cadastre e administre seus locais' : 'Disponível para assinantes Pro'}</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-primary" />
        </button>

        <AppSection title="Encontrar lugares" contentClassName="space-y-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome ou cidade…" className="h-10 rounded-full pl-9 text-base" />
          </div>
          <Button type="button" variant="outline" className="h-10 w-full justify-between rounded-full text-sm font-normal" onClick={() => { setPendingCategory(category ?? ALL_VALUE); setIsCategoryDrawerOpen(true); }}>
            <span className="truncate">{currentLabel}</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          </Button>
        </AppSection>

        <Drawer open={isCategoryDrawerOpen} onOpenChange={setIsCategoryDrawerOpen}>
          <DrawerContent className="mx-auto max-h-[75vh] w-[calc(100%-2rem)] max-w-md rounded-t-2xl border-2 border-primary bg-white/70 px-4 pb-4 shadow-xl backdrop-blur-md">
            <DrawerHeader className="px-0 pb-2 pt-3 text-center"><DrawerTitle className="text-base font-semibold">Selecionar categoria</DrawerTitle></DrawerHeader>
            <WheelPicker value={pendingCategory} onChange={setPendingCategory} options={[{ value: ALL_VALUE, label: 'Todas as categorias' }, ...VENUE_CATEGORIES.map(c => ({ value: c.value, label: `${c.emoji} ${c.label}` }))]} visibleItems={5} itemHeight={44} />
            <DrawerFooter className="flex-row gap-2 px-0 pt-4 sm:flex-row">
              <Button type="button" variant="outline" className="h-10 flex-1 rounded-full" onClick={() => setIsCategoryDrawerOpen(false)}>Cancelar</Button>
              <Button type="button" className="h-10 flex-1 rounded-full" onClick={() => { setCategory(pendingCategory === ALL_VALUE ? null : pendingCategory as VenueCategory); setIsCategoryDrawerOpen(false); }}>Confirmar</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>

        {isLoading ? (
          <div className="rounded-3xl border border-border/60 bg-card py-10 text-center text-sm text-muted-foreground shadow-bento">Carregando…</div>
        ) : venues.length === 0 ? (
          <div className="rounded-3xl border border-border/60 bg-card px-5 py-10 text-center shadow-bento">
            <MapPin className="mx-auto h-9 w-9 text-primary/40" />
            <p className="mt-3 text-sm text-foreground">Nenhum lugar encontrado por aqui ainda.</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">É dono de um bar, restaurante ou festa? Cadastre o seu.</p>
            <Link to="/to-aqui/owner/venue/new"><Button className="mt-4 h-10 rounded-full">Cadastrar local</Button></Link>
          </div>
        ) : (
          <ul className="space-y-2.5" aria-label="Locais encontrados">
            {venues.map(v => {
              const cat = VENUE_CATEGORIES.find(c => c.value === v.category);
              return (
                <li key={v.id}>
                  <Link to={`/to-aqui/venue/${v.id}`} className="flex items-center gap-3 rounded-3xl border border-border/60 bg-card p-3 shadow-bento transition-transform duration-200 active:scale-[0.99]">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary/10 text-3xl">
                      {v.photo_url ? <img src={v.photo_url} alt={v.name} className="h-full w-full object-cover" loading="lazy" /> : cat?.emoji ?? '📍'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="line-clamp-2 text-sm font-medium leading-5 text-foreground">{v.name}</h2>
                        <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      </div>
                      {cat && <span className="mt-1.5 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[11px] text-primary">{cat.label}</span>}
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{v.city}</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" />{v.online_count ?? 0} online</span>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
};

export default ToAqui;
