import { useState, type ReactNode } from "react";
import { Bell, Droplets, Timer, UtensilsCrossed, type LucideIcon } from "lucide-react";
import { AppPageHeader } from "@/components/AppPageHeader";
import { AppSection } from "@/components/AppSection";
import { AuthCard } from "@/components/AuthCard";
import { Navbar } from "@/components/Navbar";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { useNativePlatform } from "@/hooks/useNativePlatform";
import { toast } from "sonner";
import {
  MEALS,
  askPermission,
  loadReminders,
  remindersAvailable,
  saveReminders,
  waterTimes,
  type LocalReminderSettings,
} from "@/lib/localReminders";
import { cn } from "@/lib/utils";

const INTERVALS = [1, 2, 3, 4];

function ReminderToggle({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  checked: boolean;
  onChange: (on: boolean) => void;
  children?: ReactNode;
}) {
  return (
    <section className="glass-panel rounded-[28px] p-4">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-[#FF7DBE]">
          <Icon className="size-[18px]" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-foreground">{title}</h2>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        <Switch checked={checked} onCheckedChange={onChange} aria-label={title} />
      </div>
      {checked && children && <div className="mt-4 space-y-3 border-t border-white/10 pt-4">{children}</div>}
    </section>
  );
}

function TimeField({ label, value, onChange }: { label: string; value: string; onChange: (time: string) => void }) {
  return (
    <label className="flex items-center justify-between gap-3">
      <span className="text-sm text-foreground">{label}</span>
      <Input
        type="time"
        value={value}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="h-10 w-32 rounded-xl text-base"
      />
    </label>
  );
}

const Lembretes = () => {
  const { user, loading } = useAuth();
  const { isNative } = useNativePlatform();
  const [settings, setSettings] = useState<LocalReminderSettings>(loadReminders);

  if (loading) return <div className="min-h-screen bg-background" />;
  if (!user) return <AuthCard />;

  const available = remindersAvailable();

  const update = async (next: LocalReminderSettings, turningOn = false) => {
    if (turningOn && !(await askPermission())) {
      toast.error("As notificações estão desligadas", {
        description: "Libere as notificações do We Diet nos ajustes do celular e tente de novo.",
      });
      return;
    }
    setSettings(next);
    try {
      await saveReminders(next);
    } catch (error) {
      console.error("[lembretes]", error);
      toast.error("Não foi possível salvar o lembrete");
    }
  };

  const { water, meals, fasting } = settings;
  const times = waterTimes(water);

  return (
    <div className="min-h-screen bg-background pb-40 pt-[calc(env(safe-area-inset-top)+4rem)]">
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-3 px-[13px] pb-4">
        <AppPageHeader title="Lembretes" icon={Bell} description="Avisos no seu celular, na hora certa" />

        {!available ? (
          <AppSection title="Disponível no aplicativo">
            <p className="text-sm text-muted-foreground">
              {isNative
                ? "Atualize o We Diet na loja do seu celular para receber lembretes de água, refeições e jejum."
                : "Os lembretes de água, refeições e jejum chegam pelo aplicativo We Diet no celular."}
            </p>
          </AppSection>
        ) : (
          <>
            <ReminderToggle
              icon={Droplets}
              title="Água"
              description={water.on ? `${times.length} avisos por dia` : "Avisos ao longo do dia"}
              checked={water.on}
              onChange={(on) => update({ ...settings, water: { ...water, on } }, on)}
            >
              <div>
                <p className="mb-2 text-sm text-foreground">A cada</p>
                <div className="grid grid-cols-4 gap-2" role="group" aria-label="Intervalo entre avisos">
                  {INTERVALS.map((hours) => (
                    <button
                      key={hours}
                      type="button"
                      aria-pressed={water.everyHours === hours}
                      onClick={() => update({ ...settings, water: { ...water, everyHours: hours } })}
                      className={cn(
                        "h-10 rounded-full text-sm font-medium",
                        water.everyHours === hours
                          ? "bg-volt text-volt-foreground"
                          : "border border-white/10 bg-white/[0.07] text-foreground"
                      )}
                    >
                      {hours} h
                    </button>
                  ))}
                </div>
              </div>
              <TimeField label="Primeiro aviso" value={water.start} onChange={(start) => update({ ...settings, water: { ...water, start } })} />
              <TimeField label="Último até" value={water.end} onChange={(end) => update({ ...settings, water: { ...water, end } })} />
            </ReminderToggle>

            <ReminderToggle
              icon={UtensilsCrossed}
              title="Refeições"
              description="Para não esquecer de registrar"
              checked={meals.on}
              onChange={(on) => update({ ...settings, meals: { ...meals, on } }, on)}
            >
              {MEALS.map(({ key, label }) => (
                <TimeField
                  key={key}
                  label={label}
                  value={meals.times[key]}
                  onChange={(time) => update({ ...settings, meals: { ...meals, times: { ...meals.times, [key]: time } } })}
                />
              ))}
            </ReminderToggle>

            <ReminderToggle
              icon={Timer}
              title="Jejum completo"
              description="Aviso quando você atinge a meta do jejum"
              checked={fasting.on}
              onChange={(on) => update({ ...settings, fasting: { on } }, on)}
            />

            <p className="px-3 text-center text-[11px] leading-4 text-muted-foreground">
              Os avisos valem só neste aparelho e funcionam sem internet. Para economizar bateria, o celular pode atrasar alguns minutos.
            </p>
          </>
        )}
      </main>
    </div>
  );
};

export default Lembretes;
