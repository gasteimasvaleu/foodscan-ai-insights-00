import React, { useState } from 'react';
import { Heart, Activity, Watch, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { healthProviderName, healthDeviceName } from '@/lib/healthProvider';

interface HealthKitConnectProps {
  onConnect: () => Promise<boolean>;
  onDismiss: () => void;
  isLoading: boolean;
  debugStatus?: string;
}

const WATCHDOG_MS = 25000; // 25s safety net

export const HealthKitConnect: React.FC<HealthKitConnectProps> = ({
  onConnect,
  onDismiss,
  isLoading,
  debugStatus,
}) => {
  const [connecting, setConnecting] = useState(false);
  const [localStatus, setLocalStatus] = useState<string | null>(null);

  const handleConnect = async () => {
    console.log('[HealthKitConnect] Button tapped – starting connection flow');
    setConnecting(true);
    setLocalStatus('iniciando...');

    try {
      // Watchdog: if onConnect never resolves, force-fail after WATCHDOG_MS
      const result = await Promise.race([
        onConnect(),
        new Promise<'timeout'>((resolve) =>
          setTimeout(() => resolve('timeout'), WATCHDOG_MS)
        ),
      ]);

      if (result === 'timeout') {
        console.error('[HealthKitConnect] Watchdog timeout after', WATCHDOG_MS / 1000, 's');
        setLocalStatus('Timeout – o plugin nativo não respondeu');
        toast({
          title: 'Timeout na conexão',
          description: `O ${healthProviderName()} não respondeu em ${WATCHDOG_MS / 1000}s. Tente novamente ou reinicie o app.`,
          variant: 'destructive',
        });
        return;
      }

      console.log('[HealthKitConnect] onConnect resolved, success:', result);
      if (result) {
        setLocalStatus(null);
        toast({
          title: `✅ ${healthProviderName()} conectado!`,
          description: 'Seus dados de saúde serão sincronizados automaticamente.',
        });
      } else {
        setLocalStatus('falha na conexão');
        toast({
          title: 'Não foi possível conectar',
          description: `Verifique se o ${healthProviderName()} está habilitado nas configurações do seu ${healthDeviceName()}.`,
          variant: 'destructive',
        });
      }
    } catch (err: any) {
      console.error('[HealthKitConnect] onConnect error:', err?.message || String(err));
      const errorMsg = err?.message || String(err) || 'Erro desconhecido';
      setLocalStatus(`erro: ${errorMsg}`);
      toast({
        title: 'Erro ao conectar',
        description: errorMsg,
        variant: 'destructive',
      });
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div className="mb-3 animate-fade-in">
      <div className="relative rounded-3xl border border-border/60 bg-card p-4 shadow-bento">
        <button
          type="button"
          aria-label="Fechar conexão de saúde"
          onClick={onDismiss}
          className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="rounded-xl bg-primary/10 p-2 text-primary">
            <Heart className="h-5 w-5" fill="white" />
          </div>
          <h3 className="text-[13px] font-normal text-primary">{healthProviderName()}</h3>
        </div>

        <p className="mb-3 pr-5 text-xs leading-5 text-muted-foreground">
          Sincronize automaticamente seus dados de saúde para uma experiência completa.
        </p>

        <div className="mb-3 space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Activity className="w-4 h-4 text-primary" />
            <span>Passos e calorias queimadas</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Watch className="w-4 h-4 text-primary" />
            <span>Dados do Apple Watch, Garmin e Strava</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Heart className="w-4 h-4 text-primary" />
            <span>Refeições salvas no {healthProviderName()}</span>
          </div>
        </div>


        <div className="flex gap-2">
          <Button
            onClick={handleConnect}
            disabled={connecting || isLoading}
            className="h-10 flex-1 rounded-full text-xs"
          >
            {connecting ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white/10" />
                Conectando...
              </div>
            ) : (
              <>
                <Heart className="w-4 h-4 mr-2" fill="white" />
                Conectar {healthProviderName()}
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            onClick={onDismiss}
            className="h-10 rounded-full text-xs text-muted-foreground"
          >
            Agora não
          </Button>
        </div>
      </div>
    </div>
  );
};
