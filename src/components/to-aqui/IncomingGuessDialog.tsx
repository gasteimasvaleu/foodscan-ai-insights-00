import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, MessageCircle, Check, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";

export interface IncomingGuess {
  id: string;
  guess_text: string;
  senderDisplayName: string;
}

interface Props {
  guess: IncomingGuess | null;
  onClose: () => void;
}

export default function IncomingGuessDialog({ guess, onClose }: Props) {
  const [resolving, setResolving] = useState<"correct" | "wrong" | null>(null);
  const navigate = useNavigate();

  const resolve = async (status: "correct" | "wrong") => {
    if (!guess) return;
    setResolving(status);
    const { data, error } = await supabase
      .from("venue_guesses")
      .update({ status })
      .eq("id", guess.id)
      .select("dm_conversation_id")
      .maybeSingle();
    setResolving(null);
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
      return;
    }
    if (status === "correct") {
      const dmId = data?.dm_conversation_id;
      toast({
        title: "Vocês se descobriram!",
        description: "Uma conversa privada foi aberta.",
        action: dmId ? (
          <ToastAction altText="Abrir conversa" onClick={() => navigate(`/comunidade/dm/${dmId}`)}>
            <MessageCircle className="w-4 h-4 mr-1" /> Abrir
          </ToastAction>
        ) : undefined,
      });
      if (dmId) navigate(`/comunidade/dm/${dmId}`);

    } else {
      toast({ title: "Você marcou como errado", description: "Ninguém saberá o quê foi chutado." });
    }
    onClose();
  };

  return (
    <Dialog open={!!guess} onOpenChange={(o) => !o && !resolving && onClose()}>
      <DialogContent
        className="w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white/[0.07] backdrop-blur-md border-2 border-primary shadow-xl"
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-[#FD46A1]">Alguém acha que sabe quem é você</DialogTitle>
          <DialogDescription>
            <strong>{guess?.senderDisplayName}</strong> chutou:
          </DialogDescription>
        </DialogHeader>
        <div className="py-2">
          <div className="bg-primary/15 rounded-2xl p-4 text-center">
            <p className="text-lg text-foreground break-words">"{guess?.guess_text}"</p>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-3">
            Se acertar, abre uma DM e aparece no chat (sem revelar seu nome real). Se errar, nada acontece.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => resolve("wrong")}
            disabled={!!resolving}
            className="flex-1 rounded-full border-white/10"
          >
            {resolving === "wrong" ? <Loader2 className="w-4 h-4 animate-spin" /> : <><X className="mr-1.5 size-4" />Errou</>}
          </Button>
          <Button
            onClick={() => resolve("correct")}
            disabled={!!resolving}
            className="flex-1 rounded-full bg-[#FD46A1] hover:bg-[#FD46A1]/90"
          >
            {resolving === "correct" ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="mr-1.5 size-4" />Acertou!</>}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
