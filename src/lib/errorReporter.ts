import { Capacitor } from "@capacitor/core";
import { supabase } from "@/integrations/supabase/client";

const MAX_PER_SESSION = 10;
/** Ruído que não é falha do app: sem internet, pedido cancelado e avisos do navegador. */
const IGNORED = /ResizeObserver loop|^Script error\.?$|Failed to fetch|Load failed|NetworkError|AbortError|aborted|cancel/i;

const sent = new Set<string>();

/** Tira ids e datas do endereço: mesma tela, mesma falha, sem dados da pessoa. */
const cleanRoute = () =>
  window.location.pathname.replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, ":id").replace(/\/\d[\d-]*/g, "/:n");

/** Registra a falha em app_errors (Painel Administrativo > Falhas do app). Nunca lança erro. */
export function reportError(error: unknown) {
  try {
    const native = Capacitor.isNativePlatform();
    if (!native && window.location.hostname === "localhost") return;

    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    if (IGNORED.test(message) || sent.has(message) || sent.size >= MAX_PER_SESSION) return;
    sent.add(message);

    supabase
      .rpc("report_app_error", {
        _message: message,
        _stack: error instanceof Error ? error.stack : undefined,
        _route: cleanRoute(),
        _platform: Capacitor.getPlatform(),
        _app_build: __APP_BUILD__,
      })
      .then(() => {}, () => {});
  } catch {
    // O aviso de falha nunca pode causar outra falha.
  }
}

export function installErrorReporter() {
  window.addEventListener("error", (event) => {
    if (event.error) reportError(event.error);
  });
  window.addEventListener("unhandledrejection", (event) => {
    if (event.reason instanceof Error) reportError(event.reason);
  });
}
