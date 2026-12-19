import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface CreateListModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (name: string) => Promise<void> | void;
  initialName?: string;
  title?: string;
  ctaLabel?: string;
}

export const CreateListModal = ({
  open,
  onOpenChange,
  onCreate,
  initialName = "",
  title = "Nova lista",
  ctaLabel = "Criar lista",
}: CreateListModalProps) => {
  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setName(initialName);
  }, [open, initialName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    await onCreate(name.trim());
    setSaving(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[calc(100%-2rem)] max-w-md mx-auto p-0 gap-0 rounded-3xl bg-white/[0.07] backdrop-blur-md border-2 border-[#FD46A1] shadow-xl [&>button:last-child]:hidden"
      >
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label="Fechar"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#FD46A1] text-white transition-colors hover:bg-[#FD46A1]/90"
        >
          <X size={16} />
        </button>

        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          <DialogTitle className="pr-8 text-base font-semibold text-foreground">{title}</DialogTitle>

          <div className="flex flex-col gap-2">
            <label className="text-sm text-foreground/70">Nome da lista</label>
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Compras da semana"
              className="text-base bg-card"
              maxLength={60}
            />
          </div>

          <Button
            type="submit"
            disabled={!name.trim() || saving}
            className="w-full rounded-full bg-[#FD46A1] hover:bg-[#FD46A1]/90 text-white h-11 text-sm font-semibold"
          >
            {saving ? "Salvando..." : ctaLabel}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
