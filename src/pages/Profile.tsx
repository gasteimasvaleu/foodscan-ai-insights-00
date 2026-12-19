import { widgetAvailable } from "@/plugins/SharedDataPlugin";
import { AppSection } from "@/components/AppSection";
import { ProfileRow } from "@/components/profile/ProfileRow";
import { APP_VERSION, APP_BUILD_LABEL } from '@/config/version';
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";
import { User, Upload, Dumbbell, Calendar, Edit2, ClipboardList, Salad, Trash2, Smartphone, Bell, Timer, BarChart3, Sparkles, MessageSquare, Crown, ChevronRight } from "lucide-react";
import { useNativePlatform } from "@/hooks/useNativePlatform";
import { Switch } from "@/components/ui/switch";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { RemindersCard } from "@/components/RemindersCard";
import { WhatsAppNotice } from "@/components/WhatsAppNotice";
import { ProfileHeaderCard } from "@/components/profile/ProfileHeaderCard";


interface ProfileData {
  id: string;
  name: string;
  avatar_url: string | null;
  cover_url: string | null;
  bio: string | null;
  email_public: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  created_at: string;
  basal_metabolic_rate: number;
}

interface Goals {
  calories: number;
  carbohydrates: number;
  proteins: number;
  fats: number;
  diet_objective: string;
}

export default function Profile() {
  const { user, signOut, subscriptionStatus } = useAuth();
  const navigate = useNavigate();
  const { isNative, isIOS } = useNativePlatform();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [goals, setGoals] = useState<Goals | null>(null);
  const [loading, setLoading] = useState(true);
  const [editName, setEditName] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [whatsappPrefs, setWhatsappPrefs] = useState<Record<string, boolean> | null>(null);
  const [whatsappSubId, setWhatsappSubId] = useState<string | null>(null);
  const [updatingPref, setUpdatingPref] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadProfileData();
      loadGoals();
      loadWhatsappPrefs();
    }
  }, [user]);

  const loadProfileData = async () => {
    try {
      const { data, error } = await supabase.rpc("get_my_profile")
        .single();

      if (error) throw error;
      setProfile(data);
      setEditName(data.name);
    } catch (error) {
      console.error("Erro ao carregar perfil:", error);
    }
  };

  const loadGoals = async () => {
    try {
      const { data, error } = await supabase
        .from("daily_goals")
        .select("*")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      setGoals(data);
    } catch (error) {
      console.error("Erro ao carregar metas:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadWhatsappPrefs = async () => {
    try {
      const { data, error } = await supabase
        .from("whatsapp_subscriptions")
        .select("id, preferences")
        .eq("user_id", user?.id)
        .eq("verified", true)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setWhatsappSubId(data.id);
        const prefs = (data.preferences as Record<string, boolean>) || {};
        setWhatsappPrefs({
          reminders: prefs.reminders !== false,
          fasting_notification: prefs.fasting_notification !== false,
          weekly_objectives: prefs.weekly_objectives !== false,
          motivational: prefs.motivational !== false,
        });
      }
    } catch (error) {
      console.error("Erro ao carregar preferências WhatsApp:", error);
    }
  };

  const handleTogglePref = async (key: string, value: boolean) => {
    if (!whatsappSubId || !whatsappPrefs) return;
    setUpdatingPref(key);
    const newPrefs = { ...whatsappPrefs, [key]: value };
    setWhatsappPrefs(newPrefs);

    try {
      const { error } = await supabase
        .from("whatsapp_subscriptions")
        .update({ preferences: newPrefs })
        .eq("id", whatsappSubId);

      if (error) throw error;
      toast({ title: value ? "Notificação ativada" : "Notificação desativada" });
    } catch (error) {
      setWhatsappPrefs({ ...whatsappPrefs, [key]: !value });
      toast({ title: "Erro ao atualizar preferência", variant: "destructive" });
    } finally {
      setUpdatingPref(null);
    }
  };

  const handleUpdateName = async () => {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ name: editName })
        .eq("id", user?.id);

      if (error) throw error;

      setProfile((prev) => prev ? { ...prev, name: editName } : null);
      toast({ title: "Nome atualizado com sucesso!" });
    } catch (error) {
      console.error("Erro ao atualizar nome:", error);
      toast({ title: "Erro ao atualizar nome", variant: "destructive" });
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    setUploadingAvatar(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("avatars")
        .getPublicUrl(fileName);

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("id", user.id);

      if (updateError) throw updateError;

      setProfile((prev) => prev ? { ...prev, avatar_url: publicUrl } : null);
      toast({ title: "Foto de perfil atualizada!" });
    } catch (error) {
      console.error("Erro ao fazer upload:", error);
      toast({ title: "Erro ao atualizar foto", variant: "destructive" });
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (!user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="container max-w-4xl mx-auto px-[13px]">
            <div className="max-w-md mx-auto text-center space-y-6">
              <h1 className="text-lg font-semibold text-foreground">Acesso Restrito</h1>
              <p className="text-muted-foreground">
                Você precisa estar logado para acessar o seu perfil, retorne a página Inicial e faça seu login.
              </p>
              <Button onClick={() => navigate("/")} className="mt-4">
                Retornar à Página Inicial
              </Button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg">Carregando...</p>
      </div>
    );
  }

  const memberSince = profile?.created_at ? new Date(profile.created_at).toLocaleDateString("pt-BR", { month: "short", year: "numeric" }) : "";

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background pb-28 pt-[calc(env(safe-area-inset-top)+4rem)]">
      <div className="container mx-auto px-[13px] pb-4 max-w-4xl space-y-3">
        {/* Header do Perfil */}
        {profile && (
          <ProfileHeaderCard
            profile={profile}
            email={user?.email || ""}
            isPro={subscriptionStatus.subscribed}
            onProfileUpdate={(updates) => setProfile((prev) => prev ? { ...prev, ...updates } : prev)}
          />
        )}

          {/* Card de Assinatura Pro */}
          {subscriptionStatus.subscribed ? (
            <div className="glass-panel flex items-center gap-3 rounded-3xl px-4 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-[#FF7DBE]">
                <Crown className="size-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">We Diet Pro ativo</p>
                <p className="text-xs text-muted-foreground">
                  {subscriptionStatus.subscription_end
                    ? `Renova em ${new Date(subscriptionStatus.subscription_end).toLocaleDateString('pt-BR')}`
                    : 'Aproveite todos os recursos'}
                </p>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/assinar?reason=profile_upsell')}
              className="flex w-full items-center gap-3 rounded-3xl border border-white/20 bg-gradient-to-br from-[#FD46A1] to-[#FF6FB5] px-4 py-3 text-left text-white transition-transform active:scale-[0.99]"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/25">
                <Crown className="size-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">Desbloqueie o We Diet Pro</span>
                <span className="block text-xs text-white/90">FoodScan ilimitado, NutriCoach IA, cardápios e mais</span>
              </span>
              <ChevronRight className="size-4 shrink-0" />
            </button>
          )}

          {/* Ações Rápidas */}
          <AppSection title="Ações rápidas" contentClassName="space-y-2">
            <ProfileRow icon={Dumbbell} title="Ficha de Treino" description="Monte seu treino semanal" onClick={() => navigate("/profile/workout")} />
            <ProfileRow icon={ClipboardList} title="Avaliação Física" description="Registre suas medidas" onClick={() => navigate("/profile/assessment")} />
            <ProfileRow icon={Salad} title="Minhas Dietas" description="Monte sua dieta" onClick={() => navigate("/profile/diets")} />
            {widgetAvailable() && (
              <ProfileRow icon={Smartphone} title="Widget" description="Adicione o widget na tela inicial" onClick={() => navigate("/widget-guide")} />
            )}
          </AppSection>

          {/* Lembretes */}
          <RemindersCard userId={user.id} />
          <WhatsAppNotice userId={user.id} />

          {/* Notificações WhatsApp */}
          {whatsappPrefs && (
            <AppSection title="Notificações WhatsApp" contentClassName="space-y-2">
              {[
                { key: "reminders", icon: Bell, title: "Lembretes agendados", desc: "Refeições, sono, exercício, etc." },
                { key: "fasting_notification", icon: Timer, title: "Alerta de jejum completo", desc: "Aviso quando a meta de jejum é atingida" },
              ].map(({ key, icon: Icon, title, desc }) => (
                <div key={key} className="flex items-center gap-3 rounded-2xl bg-white/[0.06] px-3 py-2.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-[#FF7DBE]">
                    <Icon className="size-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                  <Switch
                    checked={whatsappPrefs[key]}
                    onCheckedChange={(v) => handleTogglePref(key, v)}
                    disabled={updatingPref === key}
                  />
                </div>
              ))}
            </AppSection>
          )}

          {/* Metas Atuais */}
          {goals && (
            <AppSection title="Metas atuais" aside={<span className="max-w-[160px] truncate text-[11px] text-muted-foreground">{goals.diet_objective}</span>}>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: "Calorias", value: goals.calories, unit: "kcal" },
                  { label: "Carbo", value: goals.carbohydrates, unit: "g" },
                  { label: "Proteína", value: goals.proteins, unit: "g" },
                  { label: "Gordura", value: goals.fats, unit: "g" },
                ].map(({ label, value, unit }) => (
                  <div key={label} className="min-w-0 rounded-2xl bg-white/[0.06] px-1 py-2 text-center">
                    <p className="truncate text-sm font-semibold tabular-nums text-foreground">{value}<span className="ml-0.5 text-[10px] font-normal text-muted-foreground">{unit}</span></p>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>
              <Button onClick={() => navigate("/controle-diario")} size="sm" className="mt-3 w-full" variant="outline">
                <Edit2 />
                Editar metas
              </Button>
            </AppSection>
          )}

          {/* Configurações */}
          <AppSection title="Configurações" contentClassName="space-y-2">
              <Button onClick={() => navigate("/whatsapp-settings")} variant="outline" size="sm" className="w-full">
                Configurações do WhatsApp
              </Button>
              <Button onClick={signOut} variant="secondary" size="sm" className="w-full">
                Sair da Conta
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" className="w-full text-red-300 border-red-400/25 hover:bg-red-500/15 hover:text-red-300">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Excluir Minha Conta
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Excluir conta permanentemente?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta ação é irreversível. Todos os seus dados serão excluídos permanentemente, incluindo refeições, exercícios, dietas e avaliações físicas.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      disabled={deletingAccount}
                      onClick={async (e) => {
                        e.preventDefault();
                        setDeletingAccount(true);
                        try {
                          const { data: { session } } = await supabase.auth.getSession();
                          if (!session) throw new Error('Não autenticado');

                          const res = await supabase.functions.invoke('delete-account', {
                            headers: { Authorization: `Bearer ${session.access_token}` },
                          });

                          if (res.error) throw res.error;

                          await supabase.auth.signOut();
                          toast({ title: '✅ Conta excluída com sucesso.' });
                          navigate('/');
                        } catch (err: any) {
                          console.error('Delete account error:', err);
                          toast({ title: 'Erro ao excluir conta', description: err?.message || 'Tente novamente.', variant: 'destructive' });
                        } finally {
                          setDeletingAccount(false);
                        }
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      {deletingAccount ? 'Excluindo...' : 'Sim, excluir minha conta'}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
          </AppSection>
          <p className="text-center text-xs text-muted-foreground pt-2 pb-4">
            Versão {APP_VERSION} · web {APP_BUILD_LABEL}
          </p>
        </div>
      </div>
    </>
  );
}
