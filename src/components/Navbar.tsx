
import { useState } from 'react';
import { ChevronRight, LogOut } from 'lucide-react';

import { Link, useLocation } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/hooks/useAuth';


export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  
  const location = useLocation();
  const { user, signOut } = useAuth();


  if (!user) return null;

  const menuItems = [
    { label: 'Meu Perfil', href: '/profile' },
    { label: 'Política de Privacidade', href: '/politica-de-privacidade' },
    { label: 'Termos de Uso', href: '/termos-de-uso' },
    { label: 'Widget iOS', href: '/widget-guide' },
    { label: 'Sobre', href: '/sobre' }
  ];

  const isActiveRoute = (href: string) => {
    return location.pathname === href;
  };

  const handleLogout = async () => {
    await signOut();
    setIsOpen(false);
  };

  return (
    <nav className="fixed left-0 right-0 top-0 z-50 border-b border-white/[0.07] bg-background/70 pt-[calc(env(safe-area-inset-top)*0.6)] backdrop-blur-xl backdrop-saturate-150" style={{ WebkitTransform: 'translateZ(0)', willChange: 'transform' }}>
      <div className="mx-auto flex h-12 max-w-4xl items-center justify-between px-[13px]">
        <Link to="/" aria-label="Início">
          {/* No celular, só o nome; com o ícone a partir do tablet. */}
          <picture>
            <source media="(min-width: 768px)" srcSet="/brand/logo-wediet.webp" />
            <img src="/brand/nome-wediet.webp" alt="We Diet" className="h-7 w-auto md:h-9" />
          </picture>
        </Link>

        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <button
              aria-label="Abrir menu do perfil"
              className="relative z-50 -mr-1.5 flex h-12 w-12 items-center justify-center transition-transform active:scale-95"
            >
              <span className="liquid-glass flex size-9 items-center justify-center rounded-full text-sm font-semibold text-white">
                {((user.user_metadata?.name as string | undefined) || user.email || '?').trim().charAt(0).toUpperCase()}
              </span>
            </button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="liquid-glass my-3 mr-3 flex h-[calc(100%-1.5rem)] w-[300px] flex-col rounded-[28px] p-0 pt-[env(safe-area-inset-top)] [&>button]:top-[calc(env(safe-area-inset-top)+1rem)] [&>button]:rounded-full [&>button]:bg-white/[0.14]"
          >
            <SheetHeader className="flex-shrink-0 px-5 pb-3 pt-4">
              <SheetTitle className="flex h-7 items-center justify-center">
                <span className="sr-only">Meu Perfil</span>
                <img src="/brand/nome-wediet.webp" alt="" className="h-7 w-auto" />
              </SheetTitle>
            </SheetHeader>

            <ScrollArea className="flex-1">
              <div className="space-y-3 px-4 pb-8">
                <div className="glass-panel divide-y divide-white/[0.08] overflow-hidden rounded-3xl">
                  {menuItems.map((item) => {
                    const active = isActiveRoute(item.href);
                    return (
                      <Link
                        key={item.label}
                        to={item.href}
                        onClick={() => setIsOpen(false)}
                        className={`flex h-12 items-center justify-between px-4 text-[15px] transition-colors active:bg-white/10 ${active ? 'font-semibold text-primary' : 'text-foreground'}`}
                      >
                        {item.label}
                        <ChevronRight className="h-4 w-4 text-white/40" />
                      </Link>
                    );
                  })}
                </div>

                <button
                  onClick={handleLogout}
                  className="glass-panel flex h-12 w-full items-center justify-between rounded-3xl px-4 text-[15px] text-red-300 transition-transform active:scale-[0.98]"
                >
                  Sair
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </ScrollArea>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
};
