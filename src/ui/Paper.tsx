import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type PointerEvent,
} from "react";
import {
  ArrowUpRight,
  GripVertical,
  MoveHorizontal,
  Sigma,
  TriangleAlert,
} from "lucide-react";
import {
  blockHeight,
  clamp,
  type Worksheet,
  type Sheet,
  type Block,
  type Equation,
  type Point,
} from "../core/model";
import { texValue, type Result } from "../core/engine";
import { Chart, Sketch } from "./Graphics";
import { MathView } from "./MathView";

export interface RegionProps {
  results: Map<string, Result>;
  grid?: boolean;
  selected?: string;
  scale?: number;
  mark?: Point | null;
  onSelect?: (id: string, showInspector?: boolean) => void;
  onEdit?: (id: string) => void;
  onMove?: (id: string, x: number, y: number) => void;
  onResize?: (id: string, width: number) => void;
  onMark?: (p: Point) => void;
  onInsert?: (p: Point, source?: string) => void;
  onJump?: (id: string) => void;
}
interface Props extends RegionProps {
  doc: Worksheet;
  page: Sheet;
  index: number;
}
function EqView({ b, r }: { b: Equation; r?: Result }) {
  if (!b.source)
    return <span className="empty-equation">Digite uma equação</span>;
  const rhs = b.source.split(":=")[1]?.trim() ?? "";
  const literal =
    /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?(?:\s+(@?[\p{L}][\p{L}\d]*(?:\^-?\d+)?(?:\s*[/*·]\s*@?[\p{L}][\p{L}\d]*(?:\^-?\d+)?)*)|$)$/u.exec(
      rhs,
    );
  const cleanUnit = (u: string) => u.replace(/[@\s]/g, "").replaceAll("·", "*");
  const compact = Boolean(
    r?.name &&
      literal &&
      !r.dependencies.size &&
      !b.substitution &&
      (!b.unit || cleanUnit(literal[1] ?? "") === cleanUnit(b.unit)),
  );
  return (
    <>
      <div
        className={
          b.source.length > 75 ? "formula-line long-formula" : "formula-line"
        }
        role="math"
        aria-label={b.source + (r?.display ? " = " + r.display : "")}
      >
        {r?.latex ? <MathView latex={r.latex} /> : <code>{b.source}</code>}
        {r?.display && !compact && (
          <>
            <span className="equals">=</span>
            <strong className="numeric-result">
              <MathView latex={texValue(r.number!, r.unit!, b.precision)} />
            </strong>
          </>
        )}
      </div>
      {r?.substitution && (
        <div className="substituted">
          <MathView
            latex={
              r.substitution + " = " + texValue(r.number!, r.unit!, b.precision)
            }
          />
        </div>
      )}
    </>
  );
}
export function RegionLayer({
  className,
  projected = false,
  blocks,
  origin,
  results,
  selected,
  grid,
  scale = 1,
  mark,
  onSelect,
  onEdit,
  onMove,
  onResize,
  onMark,
  onInsert,
  onJump,
}: RegionProps & {
  className: string;
  projected?: boolean;
  blocks: readonly Block[];
  origin: Point;
}) {
  // In the free view project positions before applying CSS limits. Paged sheets
  // already scale the enclosing paper as a whole.
  const factor = projected ? scale : 1;
  const compact = projected && scale < 0.08;
  const body = useRef<HTMLDivElement>(null);
  const space = useRef({ origin, scale });
  useLayoutEffect(() => {
    space.current = { origin, scale };
  }, [origin, scale]);
  function point(e: { clientX: number; clientY: number }): Point {
    const { origin, scale } = space.current;
    const rect = body.current!.getBoundingClientRect();
    return {
      x: origin.x + (e.clientX - rect.left) / scale,
      y: origin.y + (e.clientY - rect.top) / scale,
    };
  }
  function align(value: number, min = 0) {
    return clamp(
      grid ? Math.round(value / 8) * 8 : value,
      min,
      Number.MAX_SAFE_INTEGER,
    );
  }
  function insertionPoint(e: { clientX: number; clientY: number }) {
    const p = point(e);
    return { x: align(p.x), y: align(p.y) };
  }
  function gesture(
    e: PointerEvent<HTMLButtonElement>,
    b: Block,
    action: "move" | "resize",
  ) {
    if (!e.isPrimary || e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    const handle = e.currentTarget,
      el = handle.closest(".block") as HTMLElement;
    const stage = el.closest<HTMLElement>(".free-stage");
    const start = point(e);
    let pointer = { clientX: e.clientX, clientY: e.clientY };
    let frame = 0;
    let x = b.x,
      y = b.y,
      width = b.w;
    const originalWidth = el.style.width;
    onSelect?.(b.id, false);
    handle.setPointerCapture(e.pointerId);
    function preview() {
      const p = point(pointer);
      const dx = p.x - start.x,
        dy = p.y - start.y;
      if (action === "resize") {
        width = dx === 0 ? b.w : align(b.w + dx, 90);
        el.style.width = width + "px";
      } else {
        x = dx === 0 ? b.x : align(b.x + dx);
        y = dy === 0 ? b.y : align(b.y + dy);
        el.style.transform = `translate(${x - b.x}px, ${y - b.y}px)`;
      }
    }
    function scrollAtEdge() {
      frame = 0;
      if (!stage || !handle.isConnected) return;
      const rect = stage.getBoundingClientRect();
      const step = (v: number, low: number, high: number) => {
        if (v < low + 28) return -Math.min(14, Math.ceil((low + 28 - v) / 3));
        if (v > high - 28) return Math.min(14, Math.ceil((v - high + 28) / 3));
        return 0;
      };
      const dx = step(
        pointer.clientX,
        rect.left,
        rect.left + stage.clientWidth,
      );
      const dy =
        action === "move"
          ? step(pointer.clientY, rect.top, rect.top + stage.clientHeight)
          : 0;
      if (!dx && !dy) return;
      stage.scrollBy(dx, dy);
      preview();
      frame = requestAnimationFrame(scrollAtEdge);
    }
    function move(ev: globalThis.PointerEvent) {
      if (ev.pointerId !== e.pointerId) return;
      pointer = ev;
      preview();
      if (stage && !frame) frame = requestAnimationFrame(scrollAtEdge);
    }
    function finish(ev: globalThis.PointerEvent) {
      if (ev.pointerId !== e.pointerId) return;
      cancelAnimationFrame(frame);
      if (ev.type === "pointerup") {
        pointer = ev;
        preview();
      }
      handle.removeEventListener("lostpointercapture", finish);
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", finish);
      handle.removeEventListener("pointercancel", finish);
      el.style.transform = "";
      el.style.width = originalWidth;
      if (ev.type === "pointerup") {
        if (width !== b.w) onResize?.(b.id, width);
        if (x !== b.x || y !== b.y) onMove?.(b.id, x, y);
      }
    }
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", finish);
    handle.addEventListener("pointercancel", finish);
    handle.addEventListener("lostpointercapture", finish);
  }
  return (
    <div
      className={className}
      tabIndex={onMark ? -1 : undefined}
      onKeyDown={(e) => {
        if (
          e.target !== e.currentTarget ||
          !mark ||
          !onInsert ||
          e.nativeEvent.isComposing ||
          e.ctrlKey ||
          e.metaKey ||
          e.altKey
        )
          return;
        if (e.key === "Enter" || e.key.length === 1) {
          e.preventDefault();
          onInsert(mark, e.key === "Enter" ? "" : e.key);
        }
      }}
      ref={body}
      onClick={(e) => {
        if (e.target === e.currentTarget && onMark) {
          e.currentTarget.focus({ preventScroll: true });
          onMark(insertionPoint(e));
        }
      }}
      onDoubleClick={(e) => {
        if (e.target === e.currentTarget) onInsert?.(insertionPoint(e));
      }}
    >
      {mark && (
        <i
          className="insertion"
          style={{
            left: (mark.x - origin.x) * factor,
            top: (mark.y - origin.y) * factor,
          }}
        />
      )}
      {blocks.map((b) => {
        const r = results.get(b.id),
          ref = b.kind === "summary" ? results.get(b.target) : undefined;
        return (
          <div
            key={b.id}
            data-region={b.id}
            tabIndex={onSelect ? 0 : undefined}
            role={onSelect ? "group" : undefined}
            aria-label={b.label || (b.kind === "text" ? b.text : b.kind)}
            className={`block b-${b.kind} ${compact ? "overview-region" : ""} ${selected === b.id ? "selected" : ""} ${r?.error ? "invalid" : ""}`}
            style={{
              left: (b.x - origin.x) * factor,
              top: (b.y - origin.y) * factor,
              width: compact ? Math.max(6, b.w * factor) : b.w,
              height: compact
                ? Math.max(4, blockHeight(b) * factor)
                : undefined,
              scale: projected && !compact ? scale : undefined,
            }}
            onClick={(e) => {
              e.stopPropagation();
              const selection = window.getSelection();
              onSelect?.(
                b.id,
                !(
                  selection &&
                  !selection.isCollapsed &&
                  e.currentTarget.contains(selection.anchorNode)
                ),
              );
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              onEdit?.(b.id);
            }}
            onKeyDown={(e) => {
              if (e.target === e.currentTarget && e.key === "Enter") {
                e.preventDefault();
                onSelect?.(b.id);
                onEdit?.(b.id);
              }
            }}
          >
            {!compact && (
              <>
                {onMove && (
                  <button
                    className="drag"
                    aria-label={"Mover " + (b.label || "região")}
                    onPointerDown={(e) => gesture(e, b, "move")}
                  >
                    <GripVertical size={15} aria-hidden="true" />
                  </button>
                )}
                {onResize && (
                  <button
                    type="button"
                    className="resize"
                    aria-label={"Redimensionar " + (b.label || "região")}
                    onPointerDown={(e) => gesture(e, b, "resize")}
                  >
                    <MoveHorizontal size={14} aria-hidden="true" />
                  </button>
                )}
                {b.kind === "text" &&
                  (b.style === "heading" ? (
                    <h2>{b.text}</h2>
                  ) : (
                    <p className="note">{b.text}</p>
                  ))}
                {b.kind === "image" && (
                  <>
                    {b.src.startsWith("sketch:") ? (
                      <div style={{ height: b.height }}>
                        <Sketch kind={b.src} />
                      </div>
                    ) : b.src ? (
                      <img
                        src={b.src}
                        alt={b.label || "Imagem incorporada"}
                        style={{ height: b.height }}
                      />
                    ) : (
                      <span className="placeholder">
                        Selecione uma imagem no inspetor.
                      </span>
                    )}
                    {b.label && <small>{b.label}</small>}
                  </>
                )}
                {b.kind === "equation" && (
                  <>
                    {b.label && <div className="field-label">{b.label}</div>}
                    <EqView b={b} r={r} />
                  </>
                )}
                {b.kind === "plot" && (
                  <>
                    <div className="plot-title">
                      {b.label || "Gráfico XY"}
                      <span>{b.expression}</span>
                    </div>
                    {r?.plot && (
                      <Chart
                        curve={r.plot}
                        width={b.w - 14}
                        variable={b.variable}
                      />
                    )}
                  </>
                )}
                {b.kind === "summary" && (
                  <div className="linked">
                    <div>
                      <small>{b.label || "Resultado vinculado"}</small>
                      <strong>
                        {ref?.display ??
                          (ref?.error
                            ? "Resultado inválido"
                            : "Escolha uma equação")}
                      </strong>
                    </div>
                    {ref?.display && onJump && (
                      <button
                        title="Ir à equação de origem"
                        aria-label="Ir à equação de origem"
                        onClick={(e) => {
                          e.stopPropagation();
                          onJump?.(b.target);
                        }}
                      >
                        <ArrowUpRight size={17} />
                      </button>
                    )}
                  </div>
                )}
                {r?.error && (
                  <div className="formula-error">
                    <TriangleAlert size={13} />
                    {r.error}
                  </div>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function Paper({ doc, page, index, ...actions }: Props) {
  return (
    <article
      className={"sheet" + (actions.grid ? " grid" : "")}
      aria-label={"Folha " + (index + 1)}
      style={{ "--sheet-scale": actions.scale ?? 1 } as CSSProperties}
    >
      <div className="sheet-head">
        <div className="folio-head">
          <span>
            <i /> MEMÓRIA DE CÁLCULO
          </span>
          <span>MATHSTRUCT</span>
        </div>
        <h1>{page.name}</h1>
      </div>
      <RegionLayer
        {...actions}
        className="page-body"
        origin={{ x: 0, y: page.startY }}
        blocks={page.blocks}
      />
      <footer className="sheet-footer">
        <span>
          <Sigma size={12} /> {doc.title}
        </span>
        <span>
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(doc.print.breaks.length).padStart(2, "0")}
        </span>
      </footer>
    </article>
  );
}
