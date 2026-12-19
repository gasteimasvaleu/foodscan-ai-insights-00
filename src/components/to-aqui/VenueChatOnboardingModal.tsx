import { GlassIcon } from "@/components/GlassIcon";
import { Heart, MessageCircle, UserRound } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface Props {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    icon: UserRound,
    title: "Toque no avatar",
    desc: "Clique no avatar ou nome de qualquer pessoa do chat pra abrir as ações disponíveis.",
  },
  {
    icon: Heart,
    glass: ["health", "suco", "cadeira", "financas"] as const,
    title: "Envie uma interação discreta",
    desc: "Mande uma paquera, ofereça um drink, convide pra mesa ou pague a conta — sem precisar escrever nada.",
  },
  {
    icon: MessageCircle,
    title: "Match abre uma conversa",
    desc: "Quando a outra pessoa retribuir a mesma ação, vocês dão match e uma DM privada é criada automaticamente.",
  },
];

export default function VenueChatOnboardingModal({ open, onClose }: Props) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-sm mx-auto bg-popover backdrop-blur-md rounded-3xl border-2 border-[#FD46A1] shadow-xl max-h-[80vh] flex flex-col p-4 sm:p-5">
        <DialogHeader className="shrink-0">
          <DialogTitle className="text-[#FD46A1] text-base text-center">
            Como funciona o chat do local
          </DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">
            Aqui rola um papo aberto + interações sutis com quem está no mesmo lugar.
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto flex-1 min-h-0 space-y-3 mt-2">
          {STEPS.map((s, i) => (
            <div
              key={i}
              className="flex gap-3 items-start bg-primary/10 rounded-2xl p-3"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                <s.icon className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-base text-foreground">{s.title}</p>
                <p className="text-sm text-muted-foreground leading-snug">{s.desc}</p>
                {s.glass && (
                  <div className="mt-2 flex gap-3">
                    {s.glass.map((name) => <GlassIcon key={name} name={name} className="size-9" />)}
                  </div>
                )}
              </div>
            </div>
          ))}

          <p className="text-xs text-muted-foreground text-center px-2 pb-1">
            Respeite quem disser não. Comportamentos abusivos resultam em banimento.
          </p>
        </div>

        <Button
          onClick={onClose}
          className="w-full bg-[#FD46A1] hover:bg-[#FD46A1]/90 rounded-full h-10 mt-3 shrink-0"
        >
          Entendi
        </Button>
      </DialogContent>
    </Dialog>
  );
}
