import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { WheelPicker } from "@/components/ui/wheel-picker";
import { ChevronDown, Sparkles, Loader2 } from "lucide-react";

export interface PostFormValues {
  post_type: string;
  theme: string;
  tone: string;
  audience: string;
}

const POST_TYPES = [
  { value: "carrossel", label: "Carrossel educativo" },
  { value: "dica", label: "Dica rápida" },
  { value: "receita", label: "Receita" },
  { value: "antes_depois", label: "Antes e depois" },
  { value: "story", label: "Story" },
  { value: "reel", label: "Roteiro de Reel" },
];
const TONES = ["Profissional", "Descontraído", "Motivacional", "Acolhedor", "Direto"];
const AUDIENCES = [
  "Emagrecimento",
  "Hipertrofia",
  "Saúde geral",
  "Gestantes e puérperas",
  "Diabéticos",
  "Idosos",
  "Crianças",
  "Atletas",
];

type PickerField = "post_type" | "tone" | "audience";
const PICKERS = {
  post_type: { label: "Tipo de post", options: POST_TYPES },
  tone: { label: "Tom", options: TONES.map(value => ({ label: value, value })) },
  audience: { label: "Público", options: AUDIENCES.map(value => ({ label: value, value })) },
};

interface Props {
  initial?: Partial<PostFormValues>;
  loading?: boolean;
  onSubmit: (values: PostFormValues) => void;
}

export const PostGeneratorForm = ({ initial, loading, onSubmit }: Props) => {
  const [values, setValues] = useState<PostFormValues>({
    post_type: initial?.post_type || "dica",
    theme: initial?.theme || "",
    tone: initial?.tone || "Profissional",
    audience: initial?.audience || "Saúde geral",
  });

  const update = <K extends keyof PostFormValues>(k: K, v: PostFormValues[K]) =>
    setValues((s) => ({ ...s, [k]: v }));

  const [activePicker, setActivePicker] = useState<PickerField | null>(null);
  const [pendingValue, setPendingValue] = useState("");
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const picker = activePicker ? PICKERS[activePicker] : null;

  const renderPicker = (field: PickerField) => {
    const config = PICKERS[field];
    return (
      <div className="min-w-0 space-y-2">
        <Label htmlFor={`post-${field}`} className="text-sm">{config.label}</Label>
        <Button
          id={`post-${field}`}
          type="button"
          variant="outline"
          aria-label={config.label}
          aria-haspopup="dialog"
          aria-expanded={activePicker === field}
          className="h-10 w-full justify-between gap-2 bg-card px-3 text-sm font-normal"
          onClick={(event) => {
            triggerRef.current = event.currentTarget;
            setPendingValue(values[field]);
            setActivePicker(field);
          }}
        >
          <span className="truncate">{config.options.find(option => option.value === values[field])?.label}</span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        </Button>
      </div>
    );
  };

  return (
    <section className="space-y-4 rounded-3xl border border-border/60 bg-card p-4 shadow-bento" aria-labelledby="create-post-title">
      <h2 id="create-post-title" className="text-[13px] font-normal text-primary">Criar novo post</h2>

      {renderPicker("post_type")}

      <div className="space-y-2">
        <Label className="text-sm">Tema (1 frase)</Label>
        <Textarea
          value={values.theme}
          onChange={(e) => update("theme", e.target.value)}
          placeholder="Ex: benefícios da proteína no café da manhã"
          className="bg-card min-h-[80px] text-base"
          maxLength={240}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {renderPicker("tone")}
        {renderPicker("audience")}
      </div>

      <Button
        className="h-10 w-full rounded-full text-sm"
        disabled={loading || !values.theme.trim()}
        onClick={() => onSubmit(values)}
      >
        {loading ? (
          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Gerando…</>
        ) : (
          <><Sparkles className="w-4 h-4 mr-2" /> Gerar post com IA</>
        )}
      </Button>
      <Drawer open={!!activePicker} onOpenChange={(open) => { if (!open) setActivePicker(null); }}>
        <DrawerContent
          className="mx-auto w-[calc(100%-2rem)] max-w-md max-h-[85dvh] rounded-t-2xl border-2 border-primary bg-popover shadow-xl backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
          onCloseAutoFocus={(event) => { event.preventDefault(); triggerRef.current?.focus(); }}
        >
          <DrawerHeader className="pb-2 text-center sm:text-center">
            <DrawerTitle className="text-base">Selecionar {picker?.label.toLocaleLowerCase("pt-BR")}</DrawerTitle>
            <DrawerDescription>Escolha uma opção e toque em Confirmar.</DrawerDescription>
          </DrawerHeader>
          <div className="overflow-y-auto px-4">
            {picker && <WheelPicker label={picker.label} value={pendingValue} onChange={setPendingValue} options={picker.options} />}
          </div>
          <DrawerFooter className="flex-row gap-2">
            <Button type="button" variant="outline" className="h-10 flex-1 rounded-full" onClick={() => setActivePicker(null)}>Cancelar</Button>
            <Button type="button" className="h-10 flex-1 rounded-full" onClick={() => {
              if (activePicker) update(activePicker, pendingValue);
              setActivePicker(null);
            }}>Confirmar</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </section>
  );
};
