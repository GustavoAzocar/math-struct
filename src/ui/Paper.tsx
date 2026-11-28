import { useRef, type CSSProperties, type PointerEvent } from "react";
import { ArrowUpRight, GripVertical, Sigma, TriangleAlert } from "lucide-react";
import {
  clamp,
  type Worksheet,
  type Sheet,
  type Block,
  type Equation,
} from "../core/model";
import { texValue, type Result } from "../core/engine";
import { Chart, Sketch } from "./Graphics";
import { MathView } from "./MathView";

export type Point = { x: number; y: number };
interface Props {
  doc: Worksheet;
  page: Sheet;
  index: number;
  results: Map<string, Result>;
  grid?: boolean;
  selected?: string;
  scale?: number;
  mark?: Point | null;
  onSelect?: (id: string) => void;
  onEdit?: (id: string) => void;
  onMove?: (id: string, x: number, y: number) => void;
  onMark?: (p: Point) => void;
  onInsert?: (p: Point) => void;
  onJump?: (id: string) => void;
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
export function Paper({
  doc,
  page,
  index,
  results,
  grid,
  selected,
  scale = 1,
  mark,
  onSelect,
  onEdit,
  onMove,
  onMark,
  onInsert,
  onJump,
}: Props) {
  const body = useRef<HTMLDivElement>(null);
  function point(e: { clientX: number; clientY: number }): Point {
    const rect = body.current!.getBoundingClientRect();
    return {
      x: Math.round((e.clientX - rect.left) / scale / 8) * 8,
      y: Math.min(
        Number.MAX_SAFE_INTEGER,
        page.startY + Math.round((e.clientY - rect.top) / scale / 8) * 8,
      ),
    };
  }
  function drag(e: PointerEvent<HTMLButtonElement>, b: Block) {
    e.stopPropagation();
    e.preventDefault();
    onSelect?.(b.id);
    const h = e.currentTarget,
      el = h.closest(".block") as HTMLElement,
      start = point(e);
    let target = { x: b.x, y: b.y };
    h.setPointerCapture(e.pointerId);
    function move(ev: globalThis.PointerEvent) {
      const p = point(ev);
      target = {
        x: clamp(b.x + (p.x - start.x), 0, Number.MAX_SAFE_INTEGER),
        y: clamp(b.y + (p.y - start.y), 0, Number.MAX_SAFE_INTEGER),
      };
      el.style.transform = `translate(${target.x - b.x}px, ${target.y - b.y}px)`;
    }
    function finish(ev: globalThis.PointerEvent) {
      h.removeEventListener("pointermove", move);
      h.removeEventListener("pointerup", finish);
      h.removeEventListener("pointercancel", finish);
      el.style.transform = "";
      if (ev.type === "pointerup" && (target.x !== b.x || target.y !== b.y))
        onMove?.(b.id, target.x, target.y);
    }
    h.addEventListener("pointermove", move);
    h.addEventListener("pointerup", finish);
    h.addEventListener("pointercancel", finish);
  }
  return (
    <article
      className={"sheet" + (grid ? " grid" : "")}
      aria-label={"Folha " + (index + 1)}
      style={{ "--sheet-scale": scale } as CSSProperties}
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
      <div
        className="page-body"
        ref={body}
        onClick={(e) => {
          if (e.target === e.currentTarget) onMark?.(point(e));
        }}
        onDoubleClick={(e) => {
          if (e.target === e.currentTarget) onInsert?.(point(e));
        }}
      >
        {mark && (
          <i
            className="insertion"
            style={{ left: mark.x, top: mark.y - page.startY }}
          />
        )}
        {page.blocks.map((b) => {
          const r = results.get(b.id),
            ref = b.kind === "summary" ? results.get(b.target) : undefined;
          return (
            <div
              key={b.id}
              data-region={b.id}
              tabIndex={onSelect ? 0 : undefined}
              role={onSelect ? "group" : undefined}
              aria-label={b.label || (b.kind === "text" ? b.text : b.kind)}
              className={`block b-${b.kind} ${selected === b.id ? "selected" : ""} ${r?.error ? "invalid" : ""}`}
              style={{ left: b.x, top: b.y - page.startY, width: b.w }}
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.(b.id);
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
              {onMove && (
                <button
                  className="drag"
                  aria-label={"Mover " + (b.label || "região")}
                  onPointerDown={(e) => drag(e, b)}
                >
                  <GripVertical size={15} />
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
                  {ref?.display && (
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
            </div>
          );
        })}
      </div>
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
