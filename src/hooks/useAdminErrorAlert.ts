import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const SEEN_KEY = "app_errors_seen_at";

/** Ao abrir o app, avisa os administradores se apareceu falha nova desde a última visita à tela de falhas. */
export const useAdminErrorAlert = (userId: string | undefined) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) return;
    let active = true;
    (async () => {
      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
      if (!isAdmin || !active) return;
      const since = localStorage.getItem(SEEN_KEY) ?? new Date(0).toISOString();
      const { count } = await supabase
        .from("app_errors")
        .select("id", { count: "exact", head: true })
        .is("resolved_at", null)
        .gt("last_seen_at", since);
      if (!count || !active) return;
      toast.warning(count === 1 ? "1 falha nova no app" : `${count} falhas novas no app`, {
        id: "app-errors",
        duration: 10_000,
        position: "top-center", // embaixo cobriria o menu
        actionButtonStyle: { background: "hsl(var(--primary))", color: "#fff" },
        action: { label: "Ver", onClick: () => navigate("/admin/falhas") },
      });
    })();
    return () => {
      active = false;
    };
    // Só ao abrir o app ou trocar de conta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);
};

export const markErrorsSeen = () => localStorage.setItem(SEEN_KEY, new Date().toISOString());
