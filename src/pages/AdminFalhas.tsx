import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Bug, Check, CheckCircle2, Loader2 } from "lucide-react";
import { AppPageHeader } from "@/components/AppPageHeader";
import { AppSection } from "@/components/AppSection";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { markErrorsSeen } from "@/hooks/useAdminErrorAlert";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { toast } from "sonner";

const PLATFORM: Record<string, string> = { ios: "iPhone", android: "Android", web: "Site" };

const AdminFalhas = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [allowed, setAllowed] = useState(false);
  const [errors, setErrors] = useState<Tables<"app_errors">[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("app_errors")
      .select("*")
      .is("resolved_at", null)
      .order("last_seen_at", { ascending: false })
      .limit(100);
    if (error) toast.error("Não foi possível carregar as falhas");
    else markErrorsSeen();
    setErrors(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/auth");
      return;
    }
    supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }).then(({ data }) => {
      if (!data) return navigate("/");
      setAllowed(true);
      load();
    });
  }, [user, authLoading, navigate, load]);

  const resolve = async (id: string) => {
    const { error } = await supabase.from("app_errors").update({ resolved_at: new Date().toISOString() }).eq("id", id);
    if (error) {
      toast.error("Não foi possível marcar como resolvida");
      return;
    }
    setErrors((list) => list.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-background pb-40 pt-[calc(env(safe-area-inset-top)+4rem)]">
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-3 px-[13px] pb-4">
        <AppPageHeader title="Falhas do app" icon={Bug} description="O que quebrou para alguém, do mais recente ao mais antigo" />

        {!allowed || loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : errors.length === 0 ? (
          <AppSection title="Tudo certo">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="size-5 text-volt" aria-hidden /> Nenhuma falha pendente.
            </p>
          </AppSection>
        ) : (
          errors.map((item) => (
            <article key={item.id} className="glass-panel rounded-3xl p-4">
              <p className="break-words text-sm font-semibold text-foreground">{item.message}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {PLATFORM[item.platform ?? ""] ?? "Outro"} · {item.route ?? "/"} ·{" "}
                {item.occurrences === 1 ? "1 vez" : `${item.occurrences} vezes`} · há{" "}
                {formatDistanceToNow(new Date(item.last_seen_at), { locale: ptBR })}
              </p>
              {item.stack && (
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs text-[#FF7DBE]">Detalhes técnicos</summary>
                  <pre className="mt-2 max-h-52 overflow-auto whitespace-pre-wrap break-words rounded-2xl bg-black/25 p-3 text-[11px] leading-4 text-foreground/80">
                    {item.stack}
                  </pre>
                </details>
              )}
              <Button variant="outline" onClick={() => resolve(item.id)} className="mt-3 h-9 rounded-full text-xs">
                <Check className="size-4" /> Marcar como resolvida
              </Button>
            </article>
          ))
        )}
      </main>
    </div>
  );
};

export default AdminFalhas;
