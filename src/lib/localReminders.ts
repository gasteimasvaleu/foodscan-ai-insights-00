import { Capacitor } from "@capacitor/core";

/**
 * Lembretes que o próprio celular dispara, sem internet e sem WhatsApp.
 * As escolhas ficam guardadas no aparelho, porque os avisos também são dele.
 */
export interface LocalReminderSettings {
  water: { on: boolean; everyHours: number; start: string; end: string };
  meals: { on: boolean; times: Record<MealKey, string> };
  fasting: { on: boolean };
}

export type MealKey = "cafe" | "almoco" | "lanche" | "jantar";

export const MEALS: Array<{ key: MealKey; label: string }> = [
  { key: "cafe", label: "Café da manhã" },
  { key: "almoco", label: "Almoço" },
  { key: "lanche", label: "Lanche" },
  { key: "jantar", label: "Jantar" },
];

export const DEFAULT_REMINDERS: LocalReminderSettings = {
  water: { on: false, everyHours: 2, start: "08:00", end: "20:00" },
  meals: { on: false, times: { cafe: "08:00", almoco: "12:30", lanche: "16:00", jantar: "19:30" } },
  fasting: { on: false },
};

const STORAGE_KEY = "local_reminders_v1";
const CHANNEL_ID = "lembretes";
const WATER_ID = 1000; // 1000 a 1023, um por hora
const MEAL_ID = 2000; // 2000 a 2003
const FASTING_ID = 3000;

/** Versões antigas do app (sem o plugin) e a web não têm lembretes no celular. */
export const remindersAvailable = () =>
  Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("LocalNotifications");

// Devolve o módulo, e não o plugin: o plugin do Capacitor parece uma Promise
// (responde a ".then") e, devolvido por uma função async, nunca resolveria.
const plugin = () => import("@capacitor/local-notifications");

export function loadReminders(): LocalReminderSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") as Partial<LocalReminderSettings>;
    return {
      water: { ...DEFAULT_REMINDERS.water, ...saved.water },
      meals: {
        on: saved.meals?.on ?? false,
        times: { ...DEFAULT_REMINDERS.meals.times, ...saved.meals?.times },
      },
      fasting: { ...DEFAULT_REMINDERS.fasting, ...saved.fasting },
    };
  } catch {
    return DEFAULT_REMINDERS;
  }
}

const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

/** Horários de água do dia, do início ao fim, a cada X horas. Se o fim vier antes do início, só o início. */
export function waterTimes({ everyHours, start, end }: LocalReminderSettings["water"]): string[] {
  const step = Math.max(1, everyHours) * 60;
  const times: string[] = [];
  for (let t = toMinutes(start); t <= Math.max(toMinutes(start), toMinutes(end)) && times.length < 24; t += step) {
    times.push(`${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`);
  }
  return times;
}

export async function askPermission(): Promise<boolean> {
  const { LocalNotifications } = await plugin();
  const current = await LocalNotifications.checkPermissions();
  if (current.display === "granted") return true;
  return (await LocalNotifications.requestPermissions()).display === "granted";
}

const base = {
  channelId: CHANNEL_ID,
  smallIcon: "ic_stat_wediet",
  iconColor: "#FD46A1",
  // Sem isto, o Android abre a tela "Alarmes e lembretes" dos ajustes ao ligar um lembrete.
  isExactNotification: false,
};

const daily = (id: number, time: string, title: string, body: string, route: string) => {
  const minutes = toMinutes(time);
  return {
    ...base,
    id,
    title,
    body,
    extra: { route },
    schedule: { on: { hour: Math.floor(minutes / 60), minute: minutes % 60 }, allowWhileIdle: true },
  };
};

/** Guarda as escolhas e refaz os avisos de água e refeições. */
export async function saveReminders(settings: LocalReminderSettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  if (!remindersAvailable()) return;

  const { LocalNotifications } = await plugin();
  await LocalNotifications.createChannel({ id: CHANNEL_ID, name: "Lembretes", importance: 4, vibration: true }).catch(
    () => {} // só existe no Android
  );

  await LocalNotifications.cancel({
    notifications: [
      ...Array.from({ length: 24 }, (_, i) => ({ id: WATER_ID + i })),
      ...MEALS.map((_, i) => ({ id: MEAL_ID + i })),
      ...(settings.fasting.on ? [] : [{ id: FASTING_ID }]),
    ],
  });

  const notifications = [
    ...(settings.water.on
      ? waterTimes(settings.water).map((time, i) =>
          daily(WATER_ID + i, time, "Hora da água 💧", "Um copo agora ajuda a bater sua meta de hoje.", "/hidratacao")
        )
      : []),
    ...(settings.meals.on
      ? MEALS.map(({ key, label }, i) =>
          daily(MEAL_ID + i, settings.meals.times[key], label, "Tire uma foto do prato e registre em segundos.", "/foodscan")
        )
      : []),
  ];
  if (notifications.length) await LocalNotifications.schedule({ notifications });
}

/**
 * Marca (ou desmarca, com null) o aviso de jejum completo.
 * Chame ao iniciar, ao finalizar e ao abrir a tela: reagendar não duplica, porque o id é sempre o mesmo.
 */
export async function scheduleFastingEnd(fast: { startedAt: string; hours: number } | null) {
  if (!remindersAvailable()) return;
  try {
    const { LocalNotifications } = await plugin();
    await LocalNotifications.cancel({ notifications: [{ id: FASTING_ID }] });
    if (!fast || !loadReminders().fasting.on) return;
    const at = new Date(new Date(fast.startedAt).getTime() + fast.hours * 3_600_000);
    if (at.getTime() <= Date.now()) return;
    await LocalNotifications.schedule({
      notifications: [
        {
          ...base,
          id: FASTING_ID,
          title: "Jejum completo 🎉",
          body: `Você chegou às ${fast.hours} horas. Parabéns!`,
          extra: { route: "/jejum" },
          schedule: { at, allowWhileIdle: true },
        },
      ],
    });
  } catch (error) {
    console.warn("[lembretes] jejum:", error);
  }
}

/** Ao tocar no aviso, abre a tela certa. Devolve a função que desliga a escuta. */
export function onReminderTap(open: (route: string) => void): () => void {
  if (!remindersAvailable()) return () => {};
  let remove: (() => void) | undefined;
  let stopped = false;
  plugin()
    .then(({ LocalNotifications }) =>
      LocalNotifications.addListener("localNotificationActionPerformed", ({ notification }) => {
        const route = notification.extra?.route;
        if (typeof route === "string" && route.startsWith("/")) open(route);
      })
    )
    .then((handle) => {
      if (stopped) handle.remove();
      else remove = () => handle.remove();
    })
    .catch(() => {});
  return () => {
    stopped = true;
    remove?.();
  };
}
