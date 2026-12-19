import { lazy, type ComponentType } from "react";

const RELOAD_KEY = "pageReloadedAt";

/**
 * React.lazy que se recupera sozinho: quando sai uma versão nova, os arquivos
 * da antiga somem e a tela não baixa. Recarregamos uma vez para pegar a nova.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const lazyPage = <T extends ComponentType<any>>(load: () => Promise<{ default: T }>) =>
  lazy(async () => {
    try {
      return await load();
    } catch (error) {
      const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
      if (navigator.onLine && Date.now() - last > 60_000) {
        sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
        window.location.reload();
        return new Promise<{ default: T }>(() => {});
      }
      throw error;
    }
  });
