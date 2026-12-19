import { useEffect, useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MFHeader } from "@/components/mercado-facil/MFHeader";
import { Button } from "@/components/ui/button";
import { useMFCart } from "@/hooks/mercado-facil/useMFCart";
import { useAuthContext } from "@/contexts/AuthProvider";
import { useSubscription } from "@/hooks/useSubscription";
import { formatBRL } from "@/lib/mercado-facil/formatters";
import { sendOrderToWhatsApp } from "@/lib/mercado-facil/whatsapp";
import { toast } from "@/components/ui/use-toast";
import { MFEntregadoresDisponiveis } from "@/components/mercado-facil/MFEntregadoresDisponiveis";
import { MFClientePedidosStatus } from "@/components/mercado-facil/MFClientePedidosStatus";
import { MFAddressConfirmDialog } from "@/components/mercado-facil/MFAddressConfirmDialog";
import { ProfileHeaderCard } from "@/components/profile/ProfileHeaderCard";
import type { MFLoja } from "@/lib/mercado-facil/types";

interface FullProfile {
  id: string;
  name: string;
  avatar_url: string | null;
  cover_url: string | null;
  bio: string | null;
  email_public: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  created_at: string;
}

const ADDRESS_KEY = "mf_delivery_address_v1";

const Carrinho = () => {
  const { byLoja, setQty, clearLoja, totalItens } = useMFCart();
  const { user } = useAuthContext();
  const { subscriptionStatus } = useSubscription(user);
  const [lojas, setLojas] = useState<Record<string, MFLoja>>({});
  const [profile, setProfile] = useState<FullProfile | null>(null);
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");
  const [endereco, setEndereco] = useState("");
  const [confirmLojaId, setConfirmLojaId] = useState<string | null>(null);

  const profileName = profile?.name;
  const profilePhone = profile?.phone ?? undefined;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ADDRESS_KEY);
      if (raw) {
        const v = JSON.parse(raw);
        if (v.cidade) setCidade(v.cidade);
        if (v.estado) setEstado(v.estado);
        if (v.endereco) setEndereco(v.endereco);
      }
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(ADDRESS_KEY, JSON.stringify({ cidade, estado, endereco }));
  }, [cidade, estado, endereco]);



  const lojaIds = Object.keys(byLoja);

  useEffect(() => {
    if (lojaIds.length === 0) {
      setLojas({});
      return;
    }
    supabase
      .from("mf_lojas")
      .select("*")
      .in("id", lojaIds)
      .then(({ data }) => {
        const map: Record<string, MFLoja> = {};
        ((data ?? []) as MFLoja[]).forEach((l) => (map[l.id] = l));
        setLojas(map);
      });
  }, [lojaIds.join(",")]);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }
    supabase
      .from("profiles")
      .select("id, name, avatar_url, cover_url, bio, email_public, phone, address, city, state, created_at")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        const p = (data as FullProfile | null) ?? null;
        setProfile(p);
        if (p) {
          setCidade((cur) => cur || p.city || "");
          setEstado((cur) => cur || p.state || "");
          setEndereco((cur) => cur || p.address || "");
        }
      });
  }, [user?.id]);



  const handleSend = async (lojaId: string) => {
    if (!user) {
      toast({ title: "Faça login para enviar o pedido", variant: "destructive" });
      return;
    }
    const loja = lojas[lojaId];
    const itens = byLoja[lojaId];
    if (!loja || !itens?.length) return;

    try {
      await sendOrderToWhatsApp({
        loja,
        itens,
        clienteId: user.id,
        clienteNome: profileName,
        endereco,
        cidade,
        estado,
        telefone: profilePhone,
      });

      clearLoja(lojaId);
      toast({
        title: "Pedido enviado",
        description: `Continue a conversa no WhatsApp da ${loja.nome}.`,
      });
    } catch (err) {
      console.error(err);
      toast({ title: "Não foi possível abrir o WhatsApp", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-primary">
      <MFHeader title="Carrinho" showCart={false} backTo="/mercado-facil" />
      <main className="pt-[calc(env(safe-area-inset-top)+4rem)] pb-28 px-[13px] max-w-4xl mx-auto space-y-4">
        <MFClientePedidosStatus />
        {user && profile && (
          <div className="[&>div]:mb-0">
            <ProfileHeaderCard
              profile={profile}
              email={user.email || ""}
              isPro={subscriptionStatus.subscribed}
              onProfileUpdate={(updates) =>
                setProfile((prev) => (prev ? { ...prev, ...updates } : prev))
              }
            />
          </div>
        )}
        {totalItens === 0 ? (
          <p className="text-sm text-foreground/60 text-center pt-12">
            Seu carrinho está vazio. Adicione produtos para enviar o pedido pelo WhatsApp do lojista.
          </p>
        ) : (
          <>
            <div className="bg-card border border-[#FD46A1]/30 rounded-3xl p-4 space-y-2">
              <p className="text-sm font-medium text-foreground">Entrega</p>
              <div className="grid grid-cols-[1fr_88px] gap-2">
                <input
                  type="text"
                  value={cidade}
                  onChange={(e) => setCidade(e.target.value)}
                  placeholder="Cidade (ex: Goiânia)"
                  className="w-full h-11 rounded-2xl bg-white/[0.06] border border-[#FD46A1]/30 px-4 text-base outline-none"
                />
                <input
                  type="text"
                  value={estado}
                  onChange={(e) => setEstado(e.target.value.toUpperCase().slice(0, 2))}
                  placeholder="UF"
                  maxLength={2}
                  className="w-full h-11 rounded-2xl bg-white/[0.06] border border-[#FD46A1]/30 px-4 text-base outline-none uppercase text-center"
                />
              </div>

              <input
                type="text"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                placeholder="Endereço completo (rua, número, bairro)"
                className="w-full h-11 rounded-2xl bg-white/[0.06] border border-[#FD46A1]/30 px-4 text-base outline-none"
              />
              <p className="text-[11px] text-foreground/60">
                Usado para encontrar entregadores próximos e compor a mensagem enviada.
              </p>
            </div>
            {lojaIds.map((lojaId) => {

            const loja = lojas[lojaId];
            const itens = byLoja[lojaId];
            const total = itens.reduce((s, i) => s + i.preco_centavos * i.quantidade, 0);
            return (
              <div key={lojaId} className="bg-card border border-[#FD46A1]/30 rounded-3xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold">{loja?.nome ?? "Loja"}</h2>
                  <button
                    onClick={() => clearLoja(lojaId)}
                    className="text-xs text-foreground/60 flex items-center gap-1"
                  >
                    <Trash2 size={14} /> esvaziar
                  </button>
                </div>
                <ul className="space-y-3">
                  {itens.map((i) => (
                    <li key={i.produto_id} className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/15 overflow-hidden shrink-0">
                        {i.foto_url && <img src={i.foto_url} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground truncate">{i.nome}</p>
                        <p className="text-xs text-foreground/60">{formatBRL(i.preco_centavos)} / {i.unidade}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setQty(i.produto_id, i.quantidade - 1)}
                          className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center"
                          aria-label="Diminuir"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">{i.quantidade}</span>
                        <button
                          onClick={() => setQty(i.produto_id, i.quantidade + 1)}
                          className="w-8 h-8 rounded-full bg-[#FD46A1] text-white flex items-center justify-center"
                          aria-label="Aumentar"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between pt-2 border-t">
                  <span className="text-sm text-foreground/70">Total estimado</span>
                  <span className="text-base font-bold text-[#FD46A1]">{formatBRL(total)}</span>
                </div>
                <Button
                  onClick={() => setConfirmLojaId(lojaId)}
                  disabled={!loja}
                  className="w-full bg-[#25D366] hover:bg-[#25D366]/90 rounded-2xl h-12 text-base text-white"
                >
                  Enviar pedido pelo WhatsApp
                </Button>
                <p className="text-[11px] text-center text-foreground/60">
                  Você combina disponibilidade, frete e pagamento direto com a loja.
                </p>
                {loja && user && loja.aceita_entregador && loja.quem_aciona_entregador === "cliente" && (
                  <div className="pt-3 border-t">
                    <MFEntregadoresDisponiveis
                      loja={loja}
                      cidade={cidade}
                      estado={estado}
                      endereco={endereco}
                      clienteId={user.id}
                      clienteNome={profileName}
                      telefoneCliente={profilePhone}
                      itens={itens}
                      totalCentavos={total}
                    />
                  </div>
                )}
                {loja && loja.quem_aciona_entregador !== "cliente" && (
                  <p className="text-[11px] text-center text-foreground/60 pt-2 border-t">
                    A loja se encarregará da entrega.
                  </p>
                )}
              </div>
            );
          })}
          </>
        )}
      </main>

      <MFAddressConfirmDialog
        open={!!confirmLojaId}
        onOpenChange={(o) => { if (!o) setConfirmLojaId(null); }}
        cidade={cidade}
        estado={estado}
        endereco={endereco}
        telefone={profilePhone}
        contextLabel={confirmLojaId ? lojas[confirmLojaId]?.nome : undefined}
        confirmLabel="Confirmar e enviar"
        onConfirm={() => { if (confirmLojaId) handleSend(confirmLojaId); }}
      />
    </div>
  );
};

export default Carrinho;
