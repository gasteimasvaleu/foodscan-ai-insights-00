import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CalendarDays, Camera, Dumbbell, Home, LayoutGrid } from "lucide-react";
import { MoreSheet } from "@/components/MoreSheet";

type Bubble = { x: number; width: number; visible: boolean };

// Guarda a última posição: se a barra remontar, a bolha continua daqui.
let shownBubble: Bubble = { x: 0, width: 0, visible: false };

function useNavBubble() {
  const bar = useRef<HTMLDivElement>(null);
  const [rest, setRest] = useState<Bubble>(() => shownBubble);
  const [drag, setDrag] = useState<{ x: number } | null>(null);
  const press = useRef<{ id: number; startX: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const tabs = () => [...(bar.current?.querySelectorAll<HTMLElement>("[data-tab]") ?? [])];

  useLayoutEffect(() => {
    const el = bar.current;
    if (!el) return;
    let first = true;
    let frame = 0;
    const measure = () => {
      const active = tabs().find((t) => t.dataset.status === "active" && t.dataset.tab !== "camera");
      const next = (r: Bubble): Bubble =>
        active ? { x: active.offsetLeft, width: active.offsetWidth, visible: true } : { ...r, visible: false };
      if (!first) return setRest(next);
      // Desenha a posição antiga uma vez e só então move, para a troca animar.
      first = false;
      frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => setRest(next))));
    };
    measure();
    const mutations = new MutationObserver(measure);
    mutations.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-status"] });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      mutations.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const localX = (clientX: number) => clientX - (bar.current?.getBoundingClientRect().left ?? 0);
  const tabAt = (x: number) => tabs().find((t) => x >= t.offsetLeft && x < t.offsetLeft + t.offsetWidth) ?? null;

  const handlers = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 || !tabAt(localX(e.clientX))) return;
      press.current = { id: e.pointerId, startX: e.clientX, moved: false };
      setDrag({ x: localX(e.clientX) });
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      const p = press.current;
      if (!p || p.id !== e.pointerId) return;
      // Mais de 8px: é arrasto, não toque.
      if (!p.moved && Math.abs(e.clientX - p.startX) > 8) {
        p.moved = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      setDrag({ x: localX(e.clientX) });
    },
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
      const p = press.current;
      press.current = null;
      setDrag(null);
      if (!p || p.id !== e.pointerId || !p.moved) return; // toque simples: o link navega
      const target = tabAt(localX(e.clientX));
      suppressClick.current = true;
      setTimeout(() => {
        suppressClick.current = false;
        target?.click();
      }, 0);
    },
    onPointerCancel: () => {
      press.current = null;
      setDrag(null);
    },
    onPointerLeave: () => {
      // Saiu da barra sem arrastar (sem captura): solta a bolha.
      if (press.current && !press.current.moved) {
        press.current = null;
        setDrag(null);
      }
    },
    onClickCapture: (e: React.MouseEvent) => {
      if (suppressClick.current) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
  };

  const width = rest.width || (bar.current ? bar.current.offsetWidth / 5 : 0);
  const max = (bar.current?.offsetWidth ?? 0) - width;
  const bubble = drag
    ? { x: Math.max(0, Math.min(max, drag.x - width / 2)), width, visible: true, pressed: true }
    : { ...rest, pressed: false };

  useEffect(() => {
    shownBubble = { x: bubble.x, width: bubble.width, visible: bubble.visible };
  });

  return { bar, bubble, handlers };
}

const tabClass =
  "liquid-control relative z-10 flex h-[60px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[10.5px] font-medium text-white/65 data-[status=active]:font-semibold data-[status=active]:text-volt";

export function BottomNav() {
  const { bar, bubble, handlers } = useNavBubble();
  const { pathname } = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  const status = (active: boolean) => ({
    "data-status": active ? "active" : undefined,
    "aria-current": active ? ("page" as const) : undefined,
  });
  const at = (url: string) => !moreOpen && pathname === url;

  return (
    <>
      <nav aria-label="Navegação principal" className="liquid-glass liquid-nav fixed inset-x-0 z-40 mx-auto rounded-full">
        <div ref={bar} className="nav-bar relative flex h-[60px] items-end px-1.5" {...handlers}>
          <span
            aria-hidden="true"
            className="nav-bubble"
            data-pressed={bubble.pressed || undefined}
            data-visible={bubble.visible || undefined}
            style={{ width: bubble.width, transform: `translateX(${bubble.x}px)` }}
          />
          <Link to="/" draggable={false} data-tab {...status(at("/"))} className={tabClass}>
            <Home className="size-[22px]" /> Início
          </Link>
          <Link to="/controle-diario" draggable={false} data-tab {...status(at("/controle-diario"))} className={tabClass}>
            <CalendarDays className="size-[22px]" /> Diário
          </Link>
          <Link
            to="/foodscan"
            draggable={false}
            aria-label="Escanear comida"
            aria-current={pathname === "/foodscan" ? "page" : undefined}
            data-tab="camera"
            className="liquid-control relative z-10 flex h-[60px] min-w-0 flex-1 flex-col items-center justify-end rounded-full pb-3.5"
          >
            <span className="liquid-glass liquid-glass-sunset flex size-14 shrink-0 items-center justify-center rounded-full">
              <Camera className="size-[26px]" strokeWidth={2.2} />
            </span>
          </Link>
          <Link to="/fit-tracker" draggable={false} data-tab {...status(at("/fit-tracker"))} className={tabClass}>
            <Dumbbell className="size-[22px]" /> Treino
          </Link>
          <button
            type="button"
            data-tab
            data-status={moreOpen ? "active" : undefined}
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen(true)}
            className={tabClass}
          >
            <LayoutGrid className="size-[22px]" /> Mais
          </button>
        </div>
      </nav>
      <MoreSheet open={moreOpen} onOpenChange={setMoreOpen} />
    </>
  );
}
