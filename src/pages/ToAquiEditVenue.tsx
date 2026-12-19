import { GlassIcon } from "@/components/GlassIcon";
import { PageIcon } from "@/components/PageIcon";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useVenue, VENUE_CATEGORIES, type VenueCategory } from "@/hooks/useVenues";
import { VenuePhotoHeader } from "@/components/to-aqui/VenuePhotoHeader";
import { useQueryClient } from "@tanstack/react-query";

const ToAquiEditVenue = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data: venue, isLoading } = useVenue(id);

  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [photoPath, setPhotoPath] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    category: "bar" as VenueCategory,
    city: "",
    address: "",
    description: "",
    rules: "",
    photo_url: "",
  });

  useEffect(() => {
    if (!venue) return;
    setForm({
      name: venue.name ?? "",
      category: (venue.category as VenueCategory) ?? "bar",
      city: venue.city ?? "",
      address: venue.address ?? "",
      description: venue.description ?? "",
      rules: venue.rules ?? "",
      photo_url: venue.photo_url ?? "",
    });
  }, [venue]);

  const isOwner = !!user && !!venue && venue.owner_id === user.id;

  const handleDelete = async () => {
    if (!isOwner || !id || !user) return;
    setDeleting(true);
    const { error } = await supabase.from("venues").delete().eq("id", id);
    setDeleting(false);
    if (error) {
      toast({ title: "Erro ao excluir", description: error.message, variant: "destructive" });
      return;
    }
    qc.invalidateQueries({ queryKey: ["venues", "mine", user.id] });
    qc.invalidateQueries({ queryKey: ["venues", "approved"] });
    toast({ title: "Venue excluído" });
    navigate("/to-aqui/owner");
  };

  const onPickPhoto = async (file: File) => {
    if (!file || !user) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Arquivo inválido", description: "Selecione uma imagem.", variant: "destructive" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Arquivo muito grande", description: "Limite de 5 MB.", variant: "destructive" });
      return;
    }
    setUploading(true);
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("venue-photos")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (upErr) {
      setUploading(false);
      toast({ title: "Erro no upload", description: upErr.message, variant: "destructive" });
      return;
    }
    if (photoPath) {
      await supabase.storage.from("venue-photos").remove([photoPath]);
    }
    const { data } = supabase.storage.from("venue-photos").getPublicUrl(path);
    setPhotoPath(path);
    setForm((f) => ({ ...f, photo_url: data.publicUrl }));
    setUploading(false);
  };

  const onRemovePhoto = async () => {
    if (photoPath) {
      await supabase.storage.from("venue-photos").remove([photoPath]);
    }
    setPhotoPath(null);
    setForm((f) => ({ ...f, photo_url: "" }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner || !id) return;
    if (!form.name.trim() || !form.city.trim()) {
      toast({ title: "Preencha nome e cidade", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    const { error } = await supabase
      .from("venues")
      .update({
        name: form.name.trim(),
        category: form.category,
        city: form.city.trim(),
        address: form.address.trim() || null,
        description: form.description.trim() || null,
        rules: form.rules.trim() || null,
        photo_url: form.photo_url.trim() || null,
      })
      .eq("id", id);
    setSubmitting(false);
    if (error) {
      toast({ title: "Erro ao salvar", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Alterações salvas!" });
    qc.invalidateQueries({ queryKey: ["venue", id] });
    qc.invalidateQueries({ queryKey: ["my-venues"] });
    navigate("/to-aqui/owner");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-[calc(env(safe-area-inset-top)+4rem)] text-center text-muted-foreground">
          <Loader2 className="animate-spin inline" />
        </div>
      </div>
    );
  }

  if (!venue || !isOwner) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-[calc(env(safe-area-inset-top)+4rem)] text-center">
          <p className="text-muted-foreground">Você não pode editar este venue.</p>
          <Button onClick={() => navigate("/to-aqui/owner")} className="mt-3">
            Voltar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-[calc(env(safe-area-inset-top)+4rem)] pb-28 px-[13px] max-w-4xl mx-auto">
        <div className="animate-fade-in mb-4">
          <div className="glass-panel rounded-3xl px-3.5 py-2.5 flex items-center gap-3">
            <PageIcon name="to-aqui" />
            <h1 className="text-lg font-semibold text-foreground">Editar venue</h1>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/to-aqui/owner")}
              aria-label="Voltar"
              className="ml-auto text-primary hover:bg-white/[0.12] rounded-full"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 bg-card rounded-3xl p-4 shadow-sm border border-[#FD46A1]/30">
          <VenuePhotoHeader
            photoUrl={form.photo_url || null}
            categoryIcon={VENUE_CATEGORIES.find((c) => c.value === form.category)?.icon}
            name={form.name}
            uploading={uploading}
            onPickFile={onPickPhoto}
            onRemove={onRemovePhoto}
          />

          <div>
            <label className="text-sm text-foreground/85 mb-1 block">Nome *</label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="text-base"
            />
          </div>

          <div>
            <label className="text-sm text-foreground/85 mb-1 block">Categoria *</label>
            <div className="grid grid-cols-2 gap-2">
              {VENUE_CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setForm({ ...form, category: c.value })}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-2xl text-sm transition ${
                    form.category === c.value
                      ? "bg-[#FD46A1] text-white"
                      : "bg-primary/10 text-foreground/85"
                  }`}
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background/80"><GlassIcon name={c.icon} className="size-7" /></span>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm text-foreground/85 mb-1 block">Cidade *</label>
            <Input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="text-base"
            />
          </div>

          <div>
            <label className="text-sm text-foreground/85 mb-1 block">Endereço</label>
            <Input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="text-base"
            />
          </div>

          <div>
            <label className="text-sm text-foreground/85 mb-1 block">Descrição</label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="text-base"
            />
          </div>

          <div>
            <label className="text-sm text-foreground/85 mb-1 block">Regras do chat</label>
            <Textarea
              value={form.rules}
              onChange={(e) => setForm({ ...form, rules: e.target.value })}
              rows={2}
              className="text-base"
            />
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#FD46A1] hover:bg-[#FD46A1]/90 rounded-full"
          >
            {submitting ? "Salvando…" : "Salvar alterações"}
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                type="button"
                variant="outline"
                disabled={deleting}
                className="w-full rounded-full text-red-300 border-red-400/25 hover:bg-red-500/15 hover:text-red-300"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                {deleting ? "Excluindo…" : "Excluir venue"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-popover backdrop-blur-md rounded-3xl border-2 border-primary">
              <AlertDialogHeader>
                <AlertDialogTitle>Excluir este venue?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação não pode ser desfeita. Todas as mensagens, presenças e
                  interações deste venue serão apagadas.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Sim, excluir
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </form>
      </div>
    </div>
  );
};

export default ToAquiEditVenue;
