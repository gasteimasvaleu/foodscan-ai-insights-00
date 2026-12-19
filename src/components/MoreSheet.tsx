import { useNavigate } from "react-router-dom";
import { Apple, Baby, BarChart3, Bell, CalendarCheck, ChefHat, Droplets, Dumbbell, Heart, HelpCircle, Instagram, Lock, LucideIcon, MapPin, MessageCircle, Moon, Music, Repeat, Shirt, ShoppingBag, ShoppingCart, Stethoscope, Target, Timer, Trophy, Users, UtensilsCrossed, Wallet } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useAuthContext } from "@/contexts/AuthProvider";
import { healthProviderName } from "@/lib/healthProvider";

const moreItems: Array<{
  name: string
  description: string
  url: string
  icon: LucideIcon
  isPro: boolean
  isExtra?: boolean
}> = [
  { name: "Registrar refeição", description: "Repetir refeição de ontem ou favoritos em 1 toque", url: "/adicionar-refeicao", icon: Repeat, isPro: false },
  { name: "Comunidade", description: "Compartilhe sua jornada fitness", url: "/comunidade", icon: Users, isPro: false, isExtra: true },
  { name: "Tô Aqui", description: "Bares, restaurantes e festas com chat ao vivo no local", url: "/to-aqui", icon: MapPin, isPro: false, isExtra: true },
  { name: "Loja", description: "Produtos selecionados de parceiros", url: "/loja", icon: ShoppingBag, isPro: false },
  { name: "Músicas", description: "Playlists para foco, treino, relaxar e mais", url: "/musicas", icon: Music, isPro: false, isExtra: true },
  { name: "Mercado Fácil", description: "Mercado, hortifrúti e padaria com pedido pelo WhatsApp", url: "/mercado-facil", icon: ShoppingCart, isPro: false, isExtra: true },
  { name: "Finanças", description: "Controle suas receitas, despesas e o saldo do mês", url: "/financas", icon: Wallet, isPro: false, isExtra: true },
  { name: "Alimentos", description: "Tabela nutricional e busca de alimentos", url: "/alimentos", icon: Apple, isPro: false },
  { name: "Lista de Compras", description: "Organize suas compras de mercado por categoria", url: "/lista-de-compras", icon: ShoppingCart, isPro: false },
  { name: "ServiNUTRI", description: "Rede de nutricionistas", url: "/servinutri", icon: Stethoscope, isPro: false },
  { name: "Maternidade", description: "Tentantes, gestação, pós-parto e bebê", url: "/maternidade", icon: Baby, isPro: false, isExtra: true },
  { name: "Quiz", description: "Responda quizzes, ganhe pontos e dispute o ranking", url: "/quiz", icon: HelpCircle, isPro: false },
  { name: "Desafio 14 dias", description: "Cardápio, vídeos e checklist para 14 dias de transformação", url: "/desafio-14-dias", icon: CalendarCheck, isPro: false },
  { name: "Lembretes", description: "Avisos de água, refeições e jejum no celular", url: "/lembretes", icon: Bell, isPro: false },
  { name: "Conquistas", description: "Sequência diária e medalhas desbloqueadas", url: "/conquistas", icon: Trophy, isPro: false },

  { name: "NutriCoach", description: "Chat com IA de nutrição e treinos", url: "/nutri-coach", icon: MessageCircle, isPro: true },
  { name: "Gerar Cardápio", description: "Cardápios personalizados com IA (MasterCheFIT)", url: "/masterchef", icon: UtensilsCrossed, isPro: true },
  { name: "Receitas", description: "Buscar receitas e gerenciar suas próprias", url: "/receitas", icon: UtensilsCrossed, isPro: true },
  { name: "Faça em Casa", description: "Identifique pratos por foto e gere receitas caseiras", url: "/faca-em-casa", icon: ChefHat, isPro: true },
  { name: "Provador Virtual", description: "Experimente looks com IA em fundo de estúdio", url: "/provador", icon: Shirt, isPro: true, isExtra: true },
  { name: "Gráficos e Progresso", description: "Acompanhe sua evolução", url: "/graficos-progresso", icon: BarChart3, isPro: true },
  { name: healthProviderName(), description: "Dados detalhados de saúde e atividade", url: "/apple-health", icon: Heart, isPro: true },
  { name: "Hidratação", description: "Registre bebidas e acompanhe seu progresso", url: "/hidratacao", icon: Droplets, isPro: true },
  { name: "Jejum Intermitente", description: "Controle seus ciclos de jejum", url: "/jejum", icon: Timer, isPro: true },
  { name: "Objetivos", description: "Monitore suas metas semanais", url: "/objetivos", icon: Target, isPro: true },
  { name: "Sono", description: "Registre e acompanhe a qualidade do sono", url: "/sono", icon: Moon, isPro: true },
  { name: "Treinos", description: "Vídeos de treino e dicas em casa", url: "/treinos", icon: Dumbbell, isPro: true },
  { name: "Nutricionista que Vende", description: "Crie posts para Instagram com IA — imagem, legenda e hashtags", url: "/nutricionista-que-vende", icon: Instagram, isPro: true, isExtra: true },
]

const MORE_GROUPS = [
  { id: "dieta", title: "Dieta", accent: "pink" },
  { id: "treino", title: "Treino", accent: "volt" },
  { id: "vida", title: "Vida", accent: "pink" },
  { id: "comunidade", title: "Comunidade", accent: "volt" },
] as const

const GROUP_BY_URL: Record<string, string> = {
  "/adicionar-refeicao": "dieta", "/alimentos": "dieta", "/nutri-coach": "dieta", "/masterchef": "dieta", "/receitas": "dieta",
  "/faca-em-casa": "dieta", "/hidratacao": "dieta", "/jejum": "dieta", "/lista-de-compras": "dieta",
  "/desafio-14-dias": "dieta", "/servinutri": "dieta", "/nutricionista-que-vende": "dieta",
  "/treinos": "treino", "/objetivos": "treino", "/graficos-progresso": "treino", "/apple-health": "treino",
  "/sono": "vida", "/lembretes": "vida", "/maternidade": "vida", "/financas": "vida", "/musicas": "vida",
  "/provador": "vida", "/mercado-facil": "vida", "/loja": "vida",
  "/comunidade": "comunidade", "/to-aqui": "comunidade", "/quiz": "comunidade", "/conquistas": "comunidade",
}

interface MoreSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Folha "Mais": todas as áreas do app em grade compacta de ícones. */
export function MoreSheet({ open, onOpenChange }: MoreSheetProps) {
  const navigate = useNavigate();
  const { subscriptionStatus } = useAuthContext();
  const isPro = !!subscriptionStatus?.subscribed;

  const go = (url: string) => {
    onOpenChange(false);
    navigate(url);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="liquid-glass mx-auto max-h-[82vh] max-w-xl overflow-y-auto rounded-t-[32px] border-b-0 p-0 [&>button]:right-4 [&>button]:top-[26px] [&>button]:rounded-full [&>button]:bg-white/[0.14]"
      >
        <div className="mx-auto mt-2.5 h-1 w-9 rounded-full bg-white/25" aria-hidden />
        <SheetTitle className="mt-3 flex h-7 items-center justify-center">
          <span className="sr-only">Explorar</span>
          <img src="/brand/nome-wediet.webp" alt="" className="h-7 w-auto" />
        </SheetTitle>
        <SheetDescription className="sr-only">Todas as áreas do We Diet</SheetDescription>

        <div className="space-y-5 px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-4">
          {MORE_GROUPS.map((group) => {
            const groupItems = moreItems.filter((item) => GROUP_BY_URL[item.url] === group.id);
            if (!groupItems.length) return null;
            return (
              <section key={group.id} aria-labelledby={`more-${group.id}`}>
                <h3 id={`more-${group.id}`} className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                  {group.title}
                </h3>
                <ul className="grid grid-cols-4 gap-x-1.5 gap-y-3 sm:grid-cols-6">
                  {groupItems.map((item) => {
                    const locked = item.isPro && !isPro;
                    return (
                      <li key={item.url} className="min-w-0">
                        <button
                          type="button"
                          title={item.description}
                          onClick={() => go(item.url)}
                          className="flex w-full flex-col items-center gap-1.5 transition-transform active:scale-95"
                        >
                          <span className="glass-panel relative flex size-14 items-center justify-center rounded-[20px]">
                            <item.icon className={locked ? "size-6 text-white/55" : group.accent === "volt" ? "size-6 text-volt" : "size-6 text-[#FF6DB6]"} strokeWidth={1.9} />
                            {locked && (
                              <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-white">
                                <Lock className="size-2.5" strokeWidth={3} />
                              </span>
                            )}
                          </span>
                          <span className="line-clamp-2 w-full text-center text-[11px] pb-0.5 leading-[14px] text-foreground/90">
                            {item.name}
                            {locked && <span className="sr-only"> (Pro)</span>}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
