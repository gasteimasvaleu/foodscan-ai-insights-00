import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { WhatsAppSetup } from "@/components/WhatsAppSetup";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";

import { MessageCircle } from "lucide-react";

const WhatsAppSettings = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/auth');
      }
    };
    checkAuth();
  }, [navigate]);

  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
      }
    };
    getUser();
  }, []);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-primary pt-[calc(env(safe-area-inset-top)+4rem)] pb-28">
        <div className="container max-w-4xl mx-auto px-[13px] pb-8">
        <div className="max-w-4xl mx-auto space-y-3">
            <div className="mb-3 animate-fade-in">
              <div className="glass-panel rounded-3xl px-3.5 py-2.5 flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-full bg-primary/20 text-[#FF7DBE]">
                  <MessageCircle className="size-[18px]" />
                </div>
                <h1 className="text-lg font-semibold text-foreground">Configurações WhatsApp</h1>
              </div>
            </div>

            {userId && <WhatsAppSetup userId={userId} />}

            <div className="bg-card border rounded-lg p-4 space-y-4">
              <h3 className="font-semibold text-base">📋 Comandos Disponíveis</h3>
              <div className="grid gap-3 text-sm">
                <div className="flex items-start gap-2">
                  <span className="font-mono bg-muted px-2 py-1 rounded">oi</span>
                  <span className="text-muted-foreground">Ver menu principal</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono bg-muted px-2 py-1 rounded">resumo</span>
                  <span className="text-muted-foreground">Ver resumo do dia</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono bg-muted px-2 py-1 rounded">meta</span>
                  <span className="text-muted-foreground">Ver suas metas diárias</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono bg-muted px-2 py-1 rounded">semanal</span>
                  <span className="text-muted-foreground">Ver resumo da semana</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono bg-muted px-2 py-1 rounded">ajuda</span>
                  <span className="text-muted-foreground">Ver lista de comandos</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono bg-muted px-2 py-1 rounded">📸 foto</span>
                  <span className="text-muted-foreground">Envie foto para análise automática</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
    </>
  );
};

export default WhatsAppSettings;