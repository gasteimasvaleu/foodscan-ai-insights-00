import { GlassIcon } from "@/components/GlassIcon";
import { AppSection } from '@/components/AppSection';
import { BentoProgress } from '@/components/home/BentoProgress';
import { AppPageHeader } from '@/components/AppPageHeader';
import { useEffect, useMemo, useState } from "react";
import { Plus, Save, Target, Trash2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { AuthCard } from "@/components/AuthCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { hydrationCatalog } from "@/data/hydrationCatalog";

interface HydrationRecord {
  id: string;
  beverage_key: string;
  beverage_name: string;
  volume_ml: number;
  calories: number;
  hydration_factor: number;
  hydration_impact_ml: number;
  consumed_at: string;
  consumption_date: string;
}

const formatDateOnly = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const WEEKDAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default function Hydration() {
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<HydrationRecord[]>([]);
  const [hydrationGoalMl, setHydrationGoalMl] = useState(3000);
  const [goalInput, setGoalInput] = useState("3000");
  const [savingGoal, setSavingGoal] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedBeverageKey, setSelectedBeverageKey] = useState(hydrationCatalog[0].key);
  const [volumeMl, setVolumeMl] = useState(hydrationCatalog[0].defaultVolumeOptions[0]);
  const [savingRecord, setSavingRecord] = useState(false);
  const [deletingRecordId, setDeletingRecordId] = useState<string | null>(null);

  const todayDate = useMemo(() => formatDateOnly(new Date()), []);

  const selectedBeverage = useMemo(
    () => hydrationCatalog.find((beverage) => beverage.key === selectedBeverageKey) ?? hydrationCatalog[0],
    [selectedBeverageKey]
  );

  const loadHydrationData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const today = new Date();
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - 6);

      const [recordsResult, profileResult] = await Promise.all([
        supabase
          .from("hydration_records")
          .select("*")
          .eq("user_id", user.id)
          .gte("consumption_date", formatDateOnly(weekStart))
          .lte("consumption_date", formatDateOnly(today))
          .order("consumed_at", { ascending: false }),
        supabase.rpc("get_my_profile").maybeSingle(),
      ]);

      if (recordsResult.error) throw recordsResult.error;
      if (profileResult.error) throw profileResult.error;

      const userGoal = Number((profileResult.data as { hydration_goal_ml?: number } | null)?.hydration_goal_ml) || 3000;
      setRecords((recordsResult.data ?? []) as HydrationRecord[]);
      setHydrationGoalMl(userGoal);
      setGoalInput(String(userGoal));
    } catch (error) {
      console.error("Erro ao carregar hidratação:", error);
      toast.error("Erro ao carregar dados de hidratação");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) {
      loadHydrationData();
    } else if (!authLoading && !user) {
      setLoading(false);
    }
  }, [authLoading, user]);

  const todayRecords = records.filter((record) => record.consumption_date === todayDate);

  const hydrationTodayMl = todayRecords.reduce(
    (total, record) => total + Number(record.hydration_impact_ml || 0),
    0
  );

  const hydrationPercentRaw = hydrationGoalMl > 0 ? (hydrationTodayMl / hydrationGoalMl) * 100 : 0;
  const hydrationPercentBar = Math.max(0, Math.min(100, hydrationPercentRaw));

  const weeklyData = useMemo(() => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());

    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + index);
      const key = formatDateOnly(date);

      const dayRecords = records.filter((record) => record.consumption_date === key);
      const calories = dayRecords.reduce((sum, record) => sum + Number(record.calories || 0), 0);
      const volume = dayRecords.reduce((sum, record) => sum + Number(record.volume_ml || 0), 0);

      return {
        key,
        label: WEEKDAY_LABELS[date.getDay()],
        calories,
        volume,
      };
    });

    return days;
  }, [records]);

  const maxWeeklyCalories = Math.max(1, ...weeklyData.map((item) => item.calories));
  const weeklyVolumeTotal = weeklyData.reduce((sum, item) => sum + item.volume, 0);

  const handleSaveGoal = async () => {
    if (!user) return;

    const parsedGoal = Math.max(500, Number(goalInput) || 3000);
    setSavingGoal(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({ hydration_goal_ml: parsedGoal } as never)
        .eq("id", user.id);

      if (error) throw error;
      setHydrationGoalMl(parsedGoal);
      setGoalInput(String(parsedGoal));
      toast.success("Meta de hidratação atualizada");
    } catch (error) {
      console.error("Erro ao salvar meta de hidratação:", error);
      toast.error("Não foi possível salvar sua meta");
    } finally {
      setSavingGoal(false);
    }
  };

  const handleSaveRecord = async () => {
    if (!user || !selectedBeverage) return;

    const now = new Date();
    const hydrationImpactMl = volumeMl * (selectedBeverage.hydrationFactor / 100);
    const calories = Math.round((volumeMl / 100) * selectedBeverage.defaultCaloriesPer100ml);

    setSavingRecord(true);
    try {
      const { error } = await supabase.from("hydration_records").insert({
        user_id: user.id,
        beverage_key: selectedBeverage.key,
        beverage_name: selectedBeverage.name,
        volume_ml: volumeMl,
        calories,
        hydration_factor: selectedBeverage.hydrationFactor,
        hydration_impact_ml: hydrationImpactMl,
        consumed_at: now.toISOString(),
        consumption_date: formatDateOnly(now),
      } as never);

      if (error) throw error;

      setDialogOpen(false);
      setSelectedBeverageKey(hydrationCatalog[0].key);
      setVolumeMl(hydrationCatalog[0].defaultVolumeOptions[0]);
      toast.success("Bebida registrada");
      loadHydrationData();
    } catch (error) {
      console.error("Erro ao registrar bebida:", error);
      toast.error("Erro ao registrar bebida");
    } finally {
      setSavingRecord(false);
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    if (!user) return;

    setDeletingRecordId(recordId);
    try {
      const { error } = await supabase
        .from("hydration_records")
        .delete()
        .eq("id", recordId)
        .eq("user_id", user.id);

      if (error) throw error;

      toast.success("Bebida removida");
      await loadHydrationData();
    } catch (error) {
      console.error("Erro ao remover bebida:", error);
      toast.error("Não foi possível remover a bebida");
    } finally {
      setDeletingRecordId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-primary pt-[calc(env(safe-area-inset-top)+4rem)] pb-28">
          <div className="container max-w-4xl mx-auto px-[13px] pb-4">
            <p className="text-center text-muted-foreground">Carregando hidratação...</p>
          </div>
        </div>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-primary pt-[calc(env(safe-area-inset-top)+4rem)] pb-28">
          <div className="container max-w-4xl mx-auto px-[13px] pb-4">
            <div className="max-w-md mx-auto space-y-4">
              <div className="text-center">
                <h1 className="text-lg font-semibold text-foreground mb-4">Acesso Restrito</h1>
                <p className="text-muted-foreground mb-3">Você precisa estar logado para acessar a hidratação.</p>
              </div>
              <AuthCard mode="login" />
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background pb-40 pt-[calc(env(safe-area-inset-top)+4rem)]">
        <main className="mx-auto max-w-4xl space-y-3 px-[13px] pb-4">
          <AppPageHeader title="Hidratação" icon="hidratacao" />

          <AppSection title="Progresso de hidratação" tone="blue" aside={<span className="text-xs text-bento-on">{hydrationPercentRaw.toFixed(0)}%</span>}>
            <div className="flex items-end justify-between gap-3">
              <div><p className="text-xl font-semibold leading-8 text-bento-on">{Math.round(hydrationTodayMl)} <span className="text-sm font-normal text-bento-on/60">ml</span></p><p className="mt-1 text-xs text-bento-on/60">impacto hidratante hoje</p></div>
              <p className="text-right text-xs text-bento-on/60">Meta: {hydrationGoalMl} ml</p>
            </div>
            <BentoProgress value={hydrationPercentBar} label="Progresso de hidratação" />
            <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-2 border-t border-bento-glass/10 pt-3">
              <div><Label htmlFor="hydration-goal" className="text-xs text-bento-on/60">Meta diária (ml)</Label><Input id="hydration-goal" type="number" min={500} step={100} value={goalInput} onChange={event => setGoalInput(event.target.value)} className="mt-1 h-10 border-bento-glass/15 bg-bento-glass/10 text-base text-bento-on" /></div>
              <Button type="button" onClick={handleSaveGoal} disabled={savingGoal} className="h-10 rounded-full px-4 text-xs"><Save className="h-4 w-4" />Salvar</Button>
            </div>
          </AppSection>

          <AppSection title="Calorias por bebida" aside={<span className="text-[11px] text-muted-foreground">{weeklyVolumeTotal} ml na semana</span>}>
            <div className="grid h-32 grid-cols-7 items-end gap-1.5">
              {weeklyData.map(day => {
                const barHeight = (day.calories / maxWeeklyCalories) * 100;
                return <div key={day.key} className="flex flex-col items-center gap-1.5"><p className="text-[9px] text-muted-foreground">{day.calories}</p><div className="flex h-20 w-full items-end rounded-full bg-muted p-0.5"><div className="w-full rounded-full bg-metric-water transition-[height] duration-300" style={{ height: `${Math.max(6, barHeight)}%` }} /></div><p className="text-[10px] uppercase text-muted-foreground">{day.label}</p></div>;
              })}
            </div>
          </AppSection>

          <AppSection title="Bebidas consumidas hoje" contentClassName="divide-y divide-border/60">
            {todayRecords.length === 0 ? <p className="py-4 text-center text-sm text-muted-foreground">Nenhuma bebida registrada hoje.</p> : todayRecords.map(record => {
              const catalogItem = hydrationCatalog.find(beverage => beverage.key === record.beverage_key);
              return <div key={record.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-metric-water/10"><GlassIcon name={catalogItem?.icon ?? 'suco'} className="size-7" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm text-foreground">{record.beverage_name}</p><p className="mt-0.5 text-xs text-muted-foreground">{record.volume_ml} ml · {record.calories} kcal</p></div><div className="shrink-0 text-right"><p className="text-[11px] text-muted-foreground">{new Date(record.consumed_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p><Button type="button" variant="ghost" size="sm" onClick={() => handleDeleteRecord(record.id)} disabled={deletingRecordId === record.id} className="-mr-2 h-8 px-2 text-[11px] text-destructive hover:text-destructive"><Trash2 className="h-3.5 w-3.5" />{deletingRecordId === record.id ? 'Removendo' : 'Remover'}</Button></div></div>;
            })}
          </AppSection>
        </main>

        <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-4">
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild><Button className="h-10 w-full rounded-full text-sm shadow-bento"><Plus className="h-4 w-4" />Adicionar bebida</Button></DialogTrigger>
            <DialogContent className="max-h-[85vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border-2 border-primary bg-background/70 p-4 shadow-xl backdrop-blur-md sm:p-6">
              <DialogHeader className="pr-8"><DialogTitle>Registrar bebida</DialogTitle></DialogHeader>
              <div className="space-y-4 pr-1 sm:pr-0">
                <div className="space-y-2"><Label>Escolha a bebida</Label><div className="max-h-[38vh] overflow-y-auto pr-1"><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{hydrationCatalog.map(beverage => <button key={beverage.key} type="button" onClick={() => { setSelectedBeverageKey(beverage.key); setVolumeMl(beverage.defaultVolumeOptions[0]); }} className={`flex min-h-10 w-full items-center gap-2 rounded-xl border px-2 py-1.5 text-left text-sm transition-colors ${selectedBeverageKey === beverage.key ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-white/[0.06] text-foreground'}`}><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background/80"><GlassIcon name={beverage.icon} className="size-7" /></span><span className="line-clamp-2 min-w-0 text-[13px] leading-tight">{beverage.name}</span></button>)}</div></div></div>
                <div className="space-y-2"><Label>Quantidade (ml)</Label><div className="grid grid-cols-3 gap-2">{selectedBeverage.defaultVolumeOptions.map(option => <Button key={option} type="button" variant={volumeMl === option ? 'default' : 'outline'} size="sm" className="w-full rounded-full" onClick={() => setVolumeMl(option)}>{option} ml</Button>)}</div><Input type="number" min={10} step={10} value={volumeMl} onChange={event => setVolumeMl(Math.max(10, Number(event.target.value) || 10))} className="text-base" /></div>
                <div className="border-y border-border/60 py-3 text-sm"><p className="flex items-center gap-2 font-medium"><Target className="h-4 w-4 text-primary" />Prévia do registro</p><p className="mt-2 text-xs text-muted-foreground">Hidratação: <strong className="text-foreground">{Math.round(volumeMl * (selectedBeverage.hydrationFactor / 100))} ml</strong> · Calorias: <strong className="text-foreground">{Math.round((volumeMl / 100) * selectedBeverage.defaultCaloriesPer100ml)} kcal</strong></p></div>
                <Button type="button" onClick={handleSaveRecord} disabled={savingRecord} className="h-10 w-full rounded-full">Salvar consumo</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </>
  );
}