import { scheduleFastingEnd } from '@/lib/localReminders';
import { AppSection } from '@/components/AppSection';
import { AppPageHeader } from '@/components/AppPageHeader';
import { toast } from "@/hooks/use-toast";

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Timer, Play, Square, Flame, TrendingUp } from 'lucide-react';
import { PickerButton } from '@/components/ui/picker-button';
import { format, differenceInSeconds, differenceInHours, subDays, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Navbar } from '@/components/Navbar';
import { AuthCard } from '@/components/AuthCard';
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { WheelPicker } from '@/components/ui/wheel-picker';
import { WhatsAppNotice } from '@/components/WhatsAppNotice';

const PROTOCOLS = [
  { label: '16:8', hours: 16 },
  { label: '18:6', hours: 18 },
  { label: '20:4', hours: 20 },
  { label: 'OMAD', hours: 23 },
  { label: '14:10', hours: 14 },
];

const MAX_FAST_SECONDS = 72 * 3600;
const HEALTH_WARNING = 'Jejuns acima de 24 h só devem ser feitos com acompanhamento médico ou nutricional. Se sentir tontura, fraqueza ou mal-estar, interrompa o jejum.';

const IntermittentFasting = () => {
  const { user } = useAuth();
  const [selectedProtocol, setSelectedProtocol] = useState(PROTOCOLS[0]);
  const [activeFast, setActiveFast] = useState<any>(null);
  const [isProtocolDrawerOpen, setIsProtocolDrawerOpen] = useState(false);
  const [pendingProtocol, setPendingProtocol] = useState(PROTOCOLS[0].label);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [weekHistory, setWeekHistory] = useState<any[]>([]);
  const [stats, setStats] = useState({ streak: 0, avgHours: 0, longestHours: 0 });
  const [loading, setLoading] = useState(true);
  const notificationSentRef = useRef<string | null>(null);

  const fetchData = useCallback(async (): Promise<void> => {
    if (!user?.id) return;

    // Fetch active fast (no ended_at)
    const { data: active } = await supabase
      .from('fasting_records')
      .select('*')
      .eq('user_id', user.id)
      .is('ended_at', null)
      .order('started_at', { ascending: false })
      .limit(1);

    if (active && active.length > 0 && differenceInSeconds(new Date(), new Date(active[0].started_at)) > MAX_FAST_SECONDS) {
      const capped = new Date(new Date(active[0].started_at).getTime() + MAX_FAST_SECONDS * 1000).toISOString();
      await supabase.from('fasting_records').update({ ended_at: capped }).eq('id', active[0].id);
      toast({ title: 'Encerramos seu jejum em 72 h', description: 'O timer ficou ligado.' });
      return fetchData();
    }

    if (active && active.length > 0) {
      setActiveFast(active[0]);
      const proto = PROTOCOLS.find(p => p.label === active[0].protocol);
      if (proto) setSelectedProtocol(proto);
    } else {
      setActiveFast(null);
    }

    // Fetch last 7 days of completed fasts
    const sevenDaysAgo = subDays(new Date(), 6).toISOString();
    const { data: history } = await supabase
      .from('fasting_records')
      .select('*')
      .eq('user_id', user.id)
      .not('ended_at', 'is', null)
      .gte('started_at', sevenDaysAgo)
      .order('started_at', { ascending: false });

    setWeekHistory(history || []);

    // Fetch all completed for stats
    const { data: allCompleted } = await supabase
      .from('fasting_records')
      .select('*')
      .eq('user_id', user.id)
      .not('ended_at', 'is', null)
      .order('started_at', { ascending: false });

    if (allCompleted && allCompleted.length > 0) {
      const durations = allCompleted.map(r => {
        const diff = differenceInSeconds(new Date(r.ended_at), new Date(r.started_at));
        return diff / 3600;
      }).filter(h => h >= 1 && h <= 72);
      const longest = durations.length ? Math.max(...durations) : 0;
      const avg = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;

      // Calculate streak (consecutive days with a completed fast)
      let streak = 0;
      for (let i = 0; i < 30; i++) {
        const day = startOfDay(subDays(new Date(), i));
        const nextDay = startOfDay(subDays(new Date(), i - 1));
        const hasFast = allCompleted.some(r => {
          const start = new Date(r.started_at);
          return start >= day && start < nextDay;
        });
        if (hasFast) streak++;
        else if (i > 0) break; // allow today to be missing
      }

      setStats({ streak, avgHours: Math.round(avg * 10) / 10, longestHours: Math.round(longest * 10) / 10 });
    }

    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Timer interval
  useEffect(() => {
    if (!activeFast) {
      setElapsedSeconds(0);
      return;
    }
    const calc = () => Math.min(differenceInSeconds(new Date(), new Date(activeFast.started_at)), MAX_FAST_SECONDS);
    setElapsedSeconds(calc());
    const interval = setInterval(() => setElapsedSeconds(calc()), 1000);
    return () => clearInterval(interval);
  }, [activeFast]);

  // Aviso no celular quando o jejum completar (também cancela se o jejum acabou)
  const fastStart = activeFast?.started_at as string | undefined;
  const fastHours = activeFast?.target_hours as number | undefined;
  useEffect(() => {
    if (loading) return;
    scheduleFastingEnd(fastStart && fastHours ? { startedAt: fastStart, hours: fastHours } : null);
  }, [loading, fastStart, fastHours]);

  // Send WhatsApp notification when fasting goal is reached
  useEffect(() => {
    if (!activeFast || !user?.id) return;
    const currentProgress = Math.min((elapsedSeconds / (selectedProtocol.hours * 3600)) * 100, 100);
    if (currentProgress >= 100 && notificationSentRef.current !== activeFast.id) {
      notificationSentRef.current = activeFast.id;
      supabase.functions.invoke('fasting-complete-notification', {
        body: { user_id: user.id },
      }).then(({ error }) => {
        if (error) console.error('Fasting notification error:', error);
      });
    }
  }, [elapsedSeconds, activeFast, user?.id, selectedProtocol.hours]);

  const targetSeconds = selectedProtocol.hours * 3600;
  const progress = activeFast ? Math.min((elapsedSeconds / targetSeconds) * 100, 100) : 0;
  const completed = progress >= 100;

  const radius = 65;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const formatTime = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleStart = async () => {
    if (!user?.id) return;
    const { data, error } = await supabase
      .from('fasting_records')
      .insert({
        user_id: user.id,
        target_hours: selectedProtocol.hours,
        protocol: selectedProtocol.label,
      })
      .select()
      .single();
    if (!error && data) {
      setActiveFast(data);
    }
  };

  const handleStop = async () => {
    if (!activeFast) return;
    await supabase
      .from('fasting_records')
      .update({ ended_at: new Date().toISOString() })
      .eq('id', activeFast.id);
    setActiveFast(null);
    fetchData();
  };

  // Build week days
  // Find the most recent Sunday (0 = Sunday)
  const today = new Date();
  const currentDayOfWeek = today.getDay(); // 0=Sun, 1=Mon, ...
  const lastSunday = subDays(today, currentDayOfWeek);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const day = subDays(lastSunday, -i); // Sunday + i days
    const dayStart = startOfDay(day);
    const nextDay = new Date(dayStart);
    nextDay.setDate(nextDay.getDate() + 1);
    const record = weekHistory.find(r => {
      const s = new Date(r.started_at);
      return s >= dayStart && s < nextDay;
    });
    const hours = record
      ? Math.round(differenceInSeconds(new Date(record.ended_at), new Date(record.started_at)) / 3600 * 10) / 10
      : 0;
    const target = record ? record.target_hours : selectedProtocol.hours;
    return {
      label: format(day, 'EEE', { locale: ptBR }),
      date: format(day, 'dd/MM'),
      hours,
      target,
      hit: hours >= target,
      hasRecord: !!record,
    };
  });

  if (!user) return <AuthCard />;

  if (loading) {
    return (
      <div className="min-h-screen bg-background pt-[calc(env(safe-area-inset-top)+4rem)] pb-40">
        <Navbar />
        <div className="container max-w-4xl mx-auto px-[13px] pb-4 flex justify-center">
          <div className="animate-pulse text-muted-foreground">Carregando...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-40 pt-[calc(env(safe-area-inset-top)+4rem)]">
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-3 px-[13px] pb-4">
        <AppPageHeader title="Jejum Intermitente" icon="jejum" />
        {user && <WhatsAppNotice userId={user.id} />}

        <AppSection title="Timer de jejum" tone="violet" aside={activeFast ? <span className="flex items-center gap-1.5 text-[11px] text-bento-on/70"><span className={`h-1.5 w-1.5 rounded-full ${completed ? 'bg-metric-water' : 'bg-metric-fasting'}`} />{completed ? 'Meta atingida' : 'Em jejum'}</span> : undefined}>
          {!activeFast && <PickerButton icon={Timer} open={isProtocolDrawerOpen} onClick={() => { setPendingProtocol(selectedProtocol.label); setIsProtocolDrawerOpen(true); }}>Protocolo {selectedProtocol.label}</PickerButton>}
          {activeFast && <p className="text-center text-xs text-bento-on/60">Protocolo {activeFast.protocol}</p>}
          <div className="relative mx-auto mt-2 flex h-40 w-40 items-center justify-center">
            <svg width="160" height="160" className="rotate-[-90deg]"><circle cx="80" cy="80" r={radius} fill="none" stroke="hsl(var(--bento-glass) / 0.1)" strokeWidth="7" /><circle cx="80" cy="80" r={radius} fill="none" stroke="hsl(var(--metric-fasting))" strokeWidth="7" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} className="transition-all duration-500" /></svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="font-mono text-xl font-semibold text-bento-on">{activeFast ? formatTime(elapsedSeconds) : formatTime(0)}</span><span className="mt-1 text-[10px] text-bento-on/50">Meta: {selectedProtocol.hours}h</span></div>
          </div>
          {!activeFast ? <Button onClick={handleStart} className="mt-2 h-10 w-full rounded-full text-xs"><Play className="h-4 w-4" />Iniciar jejum</Button> : <Button onClick={handleStop} variant="destructive" className="mt-2 h-10 w-full rounded-full text-xs"><Square className="h-4 w-4" />Finalizar jejum</Button>}
        </AppSection>

        <AppSection title="Últimos 7 dias">
          <div className="grid grid-cols-7 gap-1">{weekDays.map((day, i) => <div key={i} className="flex flex-col items-center gap-1"><span className="text-[9px] capitalize text-muted-foreground">{day.label}</span><div className={`flex h-9 w-9 items-center justify-center rounded-xl text-[11px] ${day.hasRecord ? day.hit ? 'bg-metric-fasting/15 text-metric-fasting' : 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>{day.hasRecord ? `${day.hours}h` : '—'}</div><span className="text-[8px] text-muted-foreground">{day.date}</span></div>)}</div>
        </AppSection>

        {activeFast && elapsedSeconds >= 24 * 3600 && <div role="alert" className="rounded-3xl border border-primary/30 bg-card p-4 text-xs leading-5 text-foreground shadow-bento">{HEALTH_WARNING}</div>}

        <AppSection title="Estatísticas">
          <div className="grid grid-cols-3 divide-x divide-border/60 text-center"><div><Flame className="mx-auto h-4 w-4 text-metric-fasting" /><p className="mt-1.5 text-base font-semibold text-foreground">{stats.streak}</p><p className="text-[10px] text-muted-foreground">Dias seguidos</p></div><div><Timer className="mx-auto h-4 w-4 text-metric-fasting" /><p className="mt-1.5 text-base font-semibold text-foreground">{stats.avgHours}h</p><p className="text-[10px] text-muted-foreground">Média</p></div><div><TrendingUp className="mx-auto h-4 w-4 text-metric-fasting" /><p className="mt-1.5 text-base font-semibold text-foreground">{stats.longestHours}h</p><p className="text-[10px] text-muted-foreground">Recorde</p></div></div>
        </AppSection>
        <p className="px-3 text-center text-[11px] leading-4 text-muted-foreground">{HEALTH_WARNING}</p>
      </main>

      <Drawer open={isProtocolDrawerOpen} onOpenChange={setIsProtocolDrawerOpen}>
        <DrawerContent className="mx-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-2 border-primary bg-popover shadow-xl backdrop-blur-md"><DrawerHeader><DrawerTitle className="text-center text-foreground">Selecionar protocolo</DrawerTitle></DrawerHeader><div className="px-4"><WheelPicker value={pendingProtocol} onChange={setPendingProtocol} options={PROTOCOLS.map(p => ({ label: `${p.label} (${p.hours}h jejum)`, value: p.label }))} /></div><DrawerFooter className="flex-row gap-2"><Button variant="outline" className="h-10 flex-1 rounded-full" onClick={() => setIsProtocolDrawerOpen(false)}>Cancelar</Button><Button className="h-10 flex-1 rounded-full" onClick={() => { const proto = PROTOCOLS.find(p => p.label === pendingProtocol); if (proto) setSelectedProtocol(proto); setIsProtocolDrawerOpen(false); }}>Confirmar</Button></DrawerFooter></DrawerContent>
      </Drawer>
    </div>
  );
};

export default IntermittentFasting;
