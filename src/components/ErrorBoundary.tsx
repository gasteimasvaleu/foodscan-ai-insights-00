import { Component, type ReactNode } from "react";
import { RefreshCw } from "lucide-react";
import { reportError } from "@/lib/errorReporter";

interface Props {
  children: ReactNode;
  /** Quando muda (ex.: a pessoa trocou de tela), o aviso some e tentamos de novo. */
  resetKey?: string;
}

/** No lugar da tela em branco, mostra um aviso com saída. */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    reportError(error);
  }

  componentDidUpdate(prev: Props) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex min-h-screen items-center justify-center bg-background px-[13px] pb-28">
        <div className="glass-panel w-full max-w-sm rounded-[28px] p-5 text-center">
          <img src="/brand/icone-wediet.webp" alt="" className="mx-auto size-14" />
          <h1 className="mt-3 text-lg font-semibold text-foreground">Algo deu errado aqui</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Seus dados estão salvos. Tente abrir de novo; se continuar, volte ao início.
          </p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => window.location.assign("/")}
              className="h-10 flex-1 rounded-full border border-white/15 bg-white/[0.07] text-sm font-medium text-foreground"
            >
              Ir para o início
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-white"
            >
              <RefreshCw className="size-4" aria-hidden /> Tentar de novo
            </button>
          </div>
        </div>
      </div>
    );
  }
}
