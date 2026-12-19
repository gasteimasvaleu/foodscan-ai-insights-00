import { GlassIcon } from "@/components/GlassIcon";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, MessageCircle, Utensils, ShieldCheck, Check } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useVenue, VENUE_CATEGORIES } from "@/hooks/useVenues";
import { supabase } from "@/integrations/supabase/client";

const PAGE_BG = "min-h-screen bg-background";

const ToAquiVenue = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: venue, isLoading } = useVenue(id);
  const [onlineCount, setOnlineCount] = useState(0);

  useEffect(() => {
    if (!id) return;
    const viewerKey = `viewer-${Math.random().toString(36).slice(2, 10)}`;
    const channel = supabase.channel(`venue-${id}`, {
      config: { presence: { key: viewerKey } },
    });
    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        setOnlineCount(Object.keys(state).length);
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);


  if (isLoading) {
    return (
      <div className={PAGE_BG}>
        <Navbar />
        <p className="text-center pt-32 text-muted-foreground">Carregando…</p>
      </div>
    );
  }

  if (!venue) {
    return (
      <div className={PAGE_BG}>
        <Navbar />
        <div className="pt-[calc(env(safe-area-inset-top)+4rem)] text-center">
          <p className="text-muted-foreground">Venue não encontrado.</p>
          <Button onClick={() => navigate("/to-aqui")} className="mt-3">
            Voltar
          </Button>
        </div>
      </div>
    );
  }

  const cat = VENUE_CATEGORIES.find((c) => c.value === venue.category);
  const ruleLines = venue.rules
    ? venue.rules.split("\n").map((l) => l.trim()).filter(Boolean)
    : [];

  return (
    <div className={PAGE_BG}>
      <Navbar />
      <div className="pt-[calc(env(safe-area-inset-top)+4rem)] pb-28">
        <div className="px-[13px] max-w-4xl mx-auto space-y-3">
          <div className="relative bg-white/[0.07] backdrop-blur-sm border border-[#FD46A1]/30 rounded-3xl overflow-hidden shadow-[0_4px_20px_-4px_rgba(253,70,161,0.25)]">
            <div className="relative h-32 bg-gradient-to-br from-[#FD46A1] to-primary/20">
              {venue.photo_url && (
                <img
                  src={venue.photo_url}
                  alt={venue.name}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              <button
                onClick={() => navigate("/to-aqui")}
                className="absolute top-3 left-3 h-8 w-8 rounded-lg bg-white/80 backdrop-blur-md text-[#FD46A1] flex items-center justify-center shadow-sm"
                aria-label="Voltar"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              {cat && (
                <span className="absolute top-3 right-3 text-xs px-3 py-1 rounded-full bg-white/80 backdrop-blur-md text-[#FD46A1] font-medium flex items-center gap-1">
                  {cat.label}
                </span>
              )}
            </div>

            <div className="px-4 pb-4">
              <div className="flex items-end justify-between gap-3 -mt-10 relative z-10">
                <div className="w-20 h-20 rounded-full bg-secondary border-4 border-popover flex items-center justify-center text-3xl shadow-md overflow-hidden">
                  {venue.photo_url ? (
                    <img src={venue.photo_url} alt={venue.name} className="w-full h-full object-cover" />
                  ) : (
                    <GlassIcon name={cat?.icon ?? "to-aqui"} className="size-12" />
                  )}
                </div>
                <Button
                  onClick={() => navigate(`/to-aqui/venue/${venue.id}/chat`)}
                  className="rounded-full bg-[#FD46A1] hover:bg-[#FD46A1]/90 h-10"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Entrar
                </Button>
              </div>

              <h1 className="text-lg font-semibold text-foreground mt-3">{venue.name}</h1>
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="h-4 w-4" />
                {venue.address ? `${venue.address} · ${venue.city}` : venue.city}
              </p>

              <div className="grid grid-cols-3 gap-2 mt-4">
                <div className="bg-primary/15 rounded-2xl p-3 text-center">
                  <MessageCircle className="w-5 h-5 text-[#FD46A1] mx-auto mb-1" />
                  <p className="text-xs font-semibold text-foreground">{onlineCount}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Online</p>
                </div>
                <div className="bg-primary/15 rounded-2xl p-3 text-center">
                  <MapPin className="w-5 h-5 text-[#FD46A1] mx-auto mb-1" />
                  <p className="text-xs font-semibold text-foreground truncate">{venue.city}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Local</p>
                </div>
                <div className="bg-primary/15 rounded-2xl p-3 text-center">
                  <GlassIcon name={cat?.icon ?? "to-aqui"} className="mx-auto -mt-1 mb-0.5 size-7" />
                  <p className="text-xs font-semibold text-foreground truncate">{cat?.label ?? "—"}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Tipo</p>
                </div>
              </div>
            </div>
          </div>

          {venue.description && (
            <div className="relative overflow-hidden bg-white/[0.07] backdrop-blur-sm border border-[#FD46A1]/30 rounded-2xl shadow-[0_4px_20px_-4px_rgba(253,70,161,0.25)] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-gradient-to-b before:from-[#FD46A1] before:to-[#FF7AC0]">
              <div className="pl-5 pr-4 py-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-8 w-8 rounded-xl bg-primary/15 flex items-center justify-center">
                    <Utensils className="w-4 h-4 text-[#FD46A1]" />
                  </div>
                  <p className="text-xs text-[#FD46A1] uppercase tracking-wide font-semibold">
                    Comida
                  </p>
                </div>
                <div className="rounded-xl bg-primary/10 border border-[#FD46A1]/15 p-4">
                  <p className="text-sm text-foreground/85 leading-relaxed whitespace-pre-wrap">
                    {venue.description}
                  </p>
                </div>
              </div>
            </div>
          )}

          {ruleLines.length > 0 && (
            <div className="relative overflow-hidden bg-white/[0.07] backdrop-blur-sm border border-[#FD46A1]/30 rounded-2xl shadow-[0_4px_20px_-4px_rgba(253,70,161,0.25)] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-gradient-to-b before:from-[#FD46A1] before:to-[#FF7AC0]">
              <div className="pl-5 pr-4 py-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-8 w-8 rounded-xl bg-primary/15 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4 text-[#FD46A1]" />
                  </div>
                  <p className="text-xs text-[#FD46A1] uppercase tracking-wide font-semibold">
                    Regras do chat
                  </p>
                </div>
                <div className="space-y-2">
                  {ruleLines.map((line, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 rounded-xl bg-primary/10 border border-[#FD46A1]/15 p-3"
                    >
                      <Check className="w-4 h-4 text-[#FD46A1] mt-0.5 shrink-0" />
                      <p className="text-sm text-foreground leading-relaxed">{line}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ToAquiVenue;
