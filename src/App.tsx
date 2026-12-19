import { Suspense, useEffect, type ReactNode } from "react";
import { SystemBars, SystemBarsStyle } from "@capacitor/core";
import { useAuth } from "@/hooks/useAuth";
import { useNativePlatform } from "@/hooks/useNativePlatform";
import { useWidgetSyncOnLaunch } from "@/hooks/useWidgetSyncOnLaunch";
import { AuthProvider } from "@/contexts/AuthProvider";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";

import { BottomNav } from "@/components/BottomNav";
import Index from "./pages/Index";

import Auth from "./pages/Auth";

import { useBadgeNotifications } from "@/hooks/useBadgeNotifications";
import { useStreakMilestones } from "@/hooks/useStreakMilestones";
import { useAdminErrorAlert } from "@/hooks/useAdminErrorAlert";
import { onReminderTap } from "@/lib/localReminders";
import { CelebrationProvider } from "@/contexts/CelebrationContext";
import { ProRoute } from "@/components/ProRoute";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { lazyPage } from "@/lib/lazyPage";
import { FREEMIUM_ENABLED } from "@/config/freemium";
// Cada tela é baixada só quando a pessoa abre; Início e Login ficam no pacote principal.
const FoodScan = lazyPage(() => import("./pages/FoodScan"));
const DailyControl = lazyPage(() => import("./pages/DailyControl"));
const FitTracker = lazyPage(() => import("./pages/FitTracker"));
const MasterCheFIT = lazyPage(() => import("./pages/MasterCheFIT"));
const About = lazyPage(() => import("./pages/About"));
const ServiNUTRI = lazyPage(() => import("./pages/ServiNUTRI"));
const Treinos = lazyPage(() => import("./pages/Treinos"));
const AdminTreinos = lazyPage(() => import("./pages/AdminTreinos"));
const AdminDashboard = lazyPage(() => import("./pages/AdminDashboard"));
const AdminSubscriptions = lazyPage(() => import("./pages/AdminSubscriptions"));
const AdminBanners = lazyPage(() => import("./pages/AdminBanners"));
const WhatsAppSettings = lazyPage(() => import("./pages/WhatsAppSettings"));
const NotFound = lazyPage(() => import("./pages/NotFound"));
const Profile = lazyPage(() => import("./pages/Profile"));
const WorkoutPlan = lazyPage(() => import("./pages/WorkoutPlan"));
const PhysicalAssessment = lazyPage(() => import("./pages/PhysicalAssessment"));
const MyDiets = lazyPage(() => import("./pages/MyDiets"));
const PrivacyPolicy = lazyPage(() => import("./pages/PrivacyPolicy"));
const TermsOfUse = lazyPage(() => import("./pages/TermsOfUse"));
const Receitas = lazyPage(() => import("./pages/Receitas"));
const Comunidade = lazyPage(() => import("./pages/Comunidade"));
const DMList = lazyPage(() => import("./pages/DMList"));
const DMThread = lazyPage(() => import("./pages/DMThread"));
const ChatGlobal = lazyPage(() => import("./pages/ChatGlobal"));
const AdminChat = lazyPage(() => import("./pages/AdminChat"));
const ChartsProgress = lazyPage(() => import("./pages/ChartsProgress"));
const NutriCoach = lazyPage(() => import("./pages/NutriCoach"));
const AppleHealth = lazyPage(() => import("./pages/AppleHealth"));
const Hydration = lazyPage(() => import("./pages/Hydration"));
const IntermittentFasting = lazyPage(() => import("./pages/IntermittentFasting"));
const Objetivos = lazyPage(() => import("./pages/Objetivos"));
const WidgetGuide = lazyPage(() => import("./pages/WidgetGuide"));
const Sleep = lazyPage(() => import("./pages/Sleep"));
const FacaEmCasa = lazyPage(() => import("./pages/FacaEmCasa"));
const Provador = lazyPage(() => import("./pages/Provador"));
const Loja = lazyPage(() => import("./pages/Loja"));
const AdminLoja = lazyPage(() => import("./pages/AdminLoja"));
const Musicas = lazyPage(() => import("./pages/Musicas"));
const AdminMusicas = lazyPage(() => import("./pages/AdminMusicas"));
const AdminAlimentosComunidade = lazyPage(() => import("./pages/AdminAlimentosComunidade"));
const ShoppingList = lazyPage(() => import("./pages/ShoppingList"));
const ShoppingListDetail = lazyPage(() => import("./pages/ShoppingListDetail"));
const AdicionarRefeicao = lazyPage(() => import("./pages/AdicionarRefeicao"));
const Maternidade = lazyPage(() => import("./pages/Maternidade"));
const Alimentos = lazyPage(() => import("./pages/Alimentos"));
const Paywall = lazyPage(() => import("./pages/Paywall"));
const Quiz = lazyPage(() => import("./pages/Quiz"));
const QuizPlay = lazyPage(() => import("./pages/QuizPlay"));
const QuizResult = lazyPage(() => import("./pages/QuizResult"));
const AdminQuiz = lazyPage(() => import("./pages/AdminQuiz"));
const AdminToAqui = lazyPage(() => import("./pages/AdminToAqui"));
const Conquistas = lazyPage(() => import("./pages/Conquistas"));
const Desafio14Dias = lazyPage(() => import("./pages/Desafio14Dias"));
const NutricionistaQueVende = lazyPage(() => import("./pages/NutricionistaQueVende"));
const ToAqui = lazyPage(() => import("./pages/ToAqui"));
const ToAquiVenue = lazyPage(() => import("./pages/ToAquiVenue"));
const ToAquiOwner = lazyPage(() => import("./pages/ToAquiOwner"));
const ToAquiNewVenue = lazyPage(() => import("./pages/ToAquiNewVenue"));
const ToAquiEditVenue = lazyPage(() => import("./pages/ToAquiEditVenue"));
const ToAquiChat = lazyPage(() => import("./pages/ToAquiChat"));
const ToAquiActivity = lazyPage(() => import("./pages/ToAquiActivity"));
const MercadoFacilIndex = lazyPage(() => import("./pages/mercado-facil/Index"));
const MercadoFacilCategoria = lazyPage(() => import("./pages/mercado-facil/Categoria"));
const MercadoFacilLoja = lazyPage(() => import("./pages/mercado-facil/Loja"));
const MercadoFacilProduto = lazyPage(() => import("./pages/mercado-facil/Produto"));
const MercadoFacilCarrinho = lazyPage(() => import("./pages/mercado-facil/Carrinho"));
const MFLojistaDashboard = lazyPage(() => import("./pages/mercado-facil/LojistaDashboard"));
const MFLojistaConfigLoja = lazyPage(() => import("./pages/mercado-facil/LojistaConfigLoja"));
const MFLojistaProdutos = lazyPage(() => import("./pages/mercado-facil/LojistaProdutos"));
const MFLojistaPedidos = lazyPage(() => import("./pages/mercado-facil/LojistaPedidos"));
const MFEntregadorCadastro = lazyPage(() => import("./pages/mercado-facil/EntregadorCadastro"));
const MFEntregadorDashboard = lazyPage(() => import("./pages/mercado-facil/EntregadorDashboard"));
const MFEntregadorEntregas = lazyPage(() => import("./pages/mercado-facil/EntregadorEntregas"));
const AdminMercadoFacil = lazyPage(() => import("./pages/admin/AdminMercadoFacil"));
const AdminEntregadores = lazyPage(() => import("./pages/admin/AdminEntregadores"));
const Financas = lazyPage(() => import("./pages/Financas"));
const FinancasDia = lazyPage(() => import("./pages/FinancasDia"));
const Lembretes = lazyPage(() => import("./pages/Lembretes"));
const AdminFalhas = lazyPage(() => import("./pages/AdminFalhas"));

// QueryClient instance
const queryClient = new QueryClient();
const AuthAwareNavbar = () => {
  const { user, authReady, subscriptionReady, subscriptionStatus } = useAuth();
  const { isNative } = useNativePlatform();
  const isNativeApp = isNative;
  const location = useLocation();
  const navigate = useNavigate();

  // Tocar num lembrete abre a tela dele
  useEffect(() => onReminderTap(navigate), [navigate]);

  // Fundo escuro: relógio e bateria do sistema em branco (iOS e Android)
  useEffect(() => {
    if (isNative) SystemBars.setStyle({ style: SystemBarsStyle.Dark }).catch(() => {});
  }, [isNative]);

  // Global widget sync on launch (iOS e Android)
  useWidgetSyncOnLaunch(user?.id);
  useBadgeNotifications(user?.id);
  useStreakMilestones(user?.id);
  useAdminErrorAlert(user?.id);

  // Hide navbar on /auth and fullscreen chat
  if (location.pathname === '/auth' || location.pathname === '/comunidade/chat' || location.pathname.startsWith('/comunidade/dm/') || /^\/to-aqui\/venue\/[^/]+\/chat$/.test(location.pathname)) return null;

  // Don't render navbar until auth is ready
  if (!authReady || !user) return null;

  // No app nativo no modo legado (sem freemium): esconde navbar enquanto não assinante
  if (!FREEMIUM_ENABLED && isNativeApp && (!subscriptionReady || !subscriptionStatus.subscribed)) return null;

  return <BottomNav />;
};

/** Se uma tela falhar, só ela mostra o aviso: o menu continua funcionando. */
const PageArea = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary resetKey={pathname}>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-background" role="status" aria-label="Carregando">
            <div className="size-8 animate-spin rounded-full border-2 border-white/15 border-t-primary" />
          </div>
        }
      >
        {children}
      </Suspense>
    </ErrorBoundary>
  );
};

const App = () => (
  <ErrorBoundary>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <CelebrationProvider>
        <BrowserRouter>
          <AuthAwareNavbar />
          <PageArea>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/workout" element={<WorkoutPlan />} />
            <Route path="/profile/assessment" element={<PhysicalAssessment />} />
            <Route path="/profile/diets" element={<MyDiets />} />
            <Route path="/graficos-progresso" element={<ProRoute feature="graficos-progresso"><ChartsProgress /></ProRoute>} />
            <Route path="/foodscan" element={<FoodScan />} />
            <Route path="/controle-diario" element={<DailyControl />} />
            <Route path="/fit-tracker" element={<ProRoute feature="fit-tracker"><FitTracker /></ProRoute>} />
            <Route path="/masterchef" element={<ProRoute feature="masterchef"><MasterCheFIT /></ProRoute>} />

            <Route path="/sobre" element={<About />} />
            <Route path="/politica-de-privacidade" element={<PrivacyPolicy />} />
            <Route path="/termos-de-uso" element={<TermsOfUse />} />
            <Route path="/servinutri" element={<ServiNUTRI />} />
            <Route path="/receitas" element={<ProRoute feature="receitas"><Receitas /></ProRoute>} />
            <Route path="/comunidade" element={<Comunidade />} />
            <Route path="/comunidade/chat" element={<ChatGlobal />} />
            <Route path="/comunidade/dm" element={<DMList />} />
            <Route path="/comunidade/dm/:id" element={<DMThread />} />
            <Route path="/admin/chat" element={<AdminChat />} />
            <Route path="/nutri-coach" element={<ProRoute feature="nutri-coach"><NutriCoach /></ProRoute>} />
            <Route path="/apple-health" element={<ProRoute feature="apple-health"><AppleHealth /></ProRoute>} />
            <Route path="/hidratacao" element={<ProRoute feature="hidratacao"><Hydration /></ProRoute>} />
            <Route path="/jejum" element={<ProRoute feature="jejum"><IntermittentFasting /></ProRoute>} />
            <Route path="/objetivos" element={<ProRoute feature="objetivos"><Objetivos /></ProRoute>} />
            <Route path="/widget-guide" element={<WidgetGuide />} />
            <Route path="/sono" element={<ProRoute feature="sono"><Sleep /></ProRoute>} />
            <Route path="/faca-em-casa" element={<ProRoute feature="faca-em-casa"><FacaEmCasa /></ProRoute>} />
            <Route path="/provador" element={<ProRoute feature="provador"><Provador /></ProRoute>} />
            <Route path="/treinos" element={<ProRoute feature="treinos"><Treinos /></ProRoute>} />
            <Route path="/nutricionista-que-vende" element={<ProRoute feature="nutricionista-que-vende"><NutricionistaQueVende /></ProRoute>} />
            <Route path="/loja" element={<Loja />} />
            <Route path="/musicas" element={<Musicas />} />
            <Route path="/admin/musicas" element={<AdminMusicas />} />
            <Route path="/lista-de-compras" element={<ShoppingList />} />
            <Route path="/lista-de-compras/:id" element={<ShoppingListDetail />} />
            <Route path="/adicionar-refeicao" element={<AdicionarRefeicao />} />
            <Route path="/maternidade" element={<Maternidade />} />
            <Route path="/alimentos" element={<Alimentos />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/banners" element={<AdminBanners />} />
            <Route path="/admin/treinos" element={<AdminTreinos />} />
            <Route path="/admin/loja" element={<AdminLoja />} />
            <Route path="/admin/alimentos-comunidade" element={<AdminAlimentosComunidade />} />
            <Route path="/admin/quiz" element={<AdminQuiz />} />
            <Route path="/admin/to-aqui" element={<AdminToAqui />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/quiz/:id" element={<QuizPlay />} />
            <Route path="/quiz/:id/resultado" element={<QuizResult />} />
            <Route path="/conquistas" element={<Conquistas />} />
            <Route path="/desafio-14-dias" element={<Desafio14Dias />} />
            <Route path="/admin/assinaturas-promocionais" element={<AdminSubscriptions />} />

            <Route path="/whatsapp-settings" element={<ProRoute feature="whatsapp-settings"><WhatsAppSettings /></ProRoute>} />
            <Route path="/assinar" element={<Paywall />} />
            <Route path="/auth" element={<Auth />} />

            <Route path="/to-aqui" element={<ToAqui />} />
            <Route path="/to-aqui/venue/:id" element={<ToAquiVenue />} />
            <Route path="/to-aqui/venue/:id/chat" element={<ToAquiChat />} />
            <Route path="/to-aqui/venue/:id/atividade" element={<ToAquiActivity />} />
            <Route path="/to-aqui/owner" element={<ProRoute feature="to-aqui-owner"><ToAquiOwner /></ProRoute>} />
            <Route path="/to-aqui/owner/venue/new" element={<ProRoute feature="to-aqui-owner"><ToAquiNewVenue /></ProRoute>} />
            <Route path="/to-aqui/owner/venue/:id/edit" element={<ProRoute feature="to-aqui-owner"><ToAquiEditVenue /></ProRoute>} />

            <Route path="/mercado-facil" element={<MercadoFacilIndex />} />
            <Route path="/mercado-facil/categoria/:slug" element={<MercadoFacilCategoria />} />
            <Route path="/mercado-facil/loja/:id" element={<MercadoFacilLoja />} />
            <Route path="/mercado-facil/produto/:id" element={<MercadoFacilProduto />} />
            <Route path="/mercado-facil/carrinho" element={<MercadoFacilCarrinho />} />
            <Route path="/mercado-facil/lojista" element={<ProRoute feature="mercado-facil-lojista"><MFLojistaDashboard /></ProRoute>} />
            <Route path="/mercado-facil/lojista/loja" element={<ProRoute feature="mercado-facil-lojista"><MFLojistaConfigLoja /></ProRoute>} />
            <Route path="/mercado-facil/lojista/produtos" element={<ProRoute feature="mercado-facil-lojista"><MFLojistaProdutos /></ProRoute>} />
            <Route path="/mercado-facil/lojista/pedidos" element={<ProRoute feature="mercado-facil-lojista"><MFLojistaPedidos /></ProRoute>} />
            <Route path="/mercado-facil/entregador" element={<MFEntregadorDashboard />} />
            <Route path="/mercado-facil/entregador/cadastro" element={<MFEntregadorCadastro />} />
            <Route path="/mercado-facil/entregador/entregas" element={<MFEntregadorEntregas />} />
            <Route path="/admin/mercado-facil" element={<AdminMercadoFacil />} />
            <Route path="/admin/entregadores" element={<AdminEntregadores />} />

            <Route path="/financas" element={<Financas />} />
            <Route path="/financas/:date" element={<FinancasDia />} />
            <Route path="/lembretes" element={<Lembretes />} />
            <Route path="/admin/falhas" element={<AdminFalhas />} />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </PageArea>
        </BrowserRouter>
        </CelebrationProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
