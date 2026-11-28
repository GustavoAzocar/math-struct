import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Check, X } from "lucide-react";
import { expressionLatex, statement, tree } from "../core/engine";
import { fromLatex } from "../core/latex";

export const PrintMath = createContext(false);
declare global {
  interface Window {
    MathLive?: { convertLatexToMathMl: (latex: string) => string };
  }
}
export function MathView({ latex }: { latex: string }) {
  // Static MathML is materialized even on pages outside the editor viewport.
  // The supplied TeX comes only from the worksheet's validated syntax tree.
  if (useContext(PrintMath)) {
    const convert = window.MathLive?.convertLatexToMathMl;
    const mathml =
      convert &&
      latex
        .split(/\\coloneq\s*/)
        .map((part) => convert(part))
        .join("<mo>:=</mo>");
    if (!mathml) return <code>{latex}</code>;
    return (
      <span
        className="print-math"
        dangerouslySetInnerHTML={{
          __html:
            '<math xmlns="http://www.w3.org/1998/Math/MathML" displaystyle="true">' +
            mathml +
            "</math>",
        }}
      />
    );
  }
  return createElement(
    "math-span",
    { key: latex, "aria-hidden": "true" },
    latex,
  );
}
interface Field extends HTMLElement {
  value: string;
  getValue(): string;
  insert(s: string): void;
  mathVirtualKeyboardPolicy: string;
  smartMode: boolean;
  onExport: (field: unknown, latex: string) => string;
}
export function VisualEditor({
  source,
  onApply,
  onClose,
}: {
  source: string;
  onApply: (s: string) => void;
  onClose: () => void;
}) {
  const host = useRef<HTMLDivElement>(null),
    field = useRef<Field | null>(null);
  const [error, setError] = useState(""),
    [ready, setReady] = useState(false),
    [linear, setLinear] = useState(source),
    [mode, setMode] = useState<"visual" | "linear">("visual");
  const draft = useRef(source);
  useEffect(() => {
    if (mode !== "visual") return;
    let active = true;
    void customElements.whenDefined("math-field").then(() => {
      if (!active || !host.current) return;
      const input = document.createElement("math-field") as Field;
      input.setAttribute("aria-label", "Equação visual");
      input.mathVirtualKeyboardPolicy = "manual";
      input.smartMode = false;
      input.onExport = (_, latex) => {
        try {
          return fromLatex(latex);
        } catch {
          return latex;
        }
      };
      try {
        input.value = draft.current ? expressionLatex(draft.current) : "";
      } catch {
        input.value = draft.current;
      }
      host.current.replaceChildren(input);
      field.current = input;
      setReady(true);
      input.focus();
    });
    return () => {
      active = false;
      field.current = null;
    };
  }, [mode]);
  function value() {
    return mode === "linear"
      ? linear
      : fromLatex(field.current?.getValue() ?? "");
  }
  function apply() {
    try {
      const s = value();
      const st = statement(s);
      tree(st.body);
      onApply(s);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function toggle(next: "linear" | "visual") {
    if (mode === next) return;
    try {
      draft.current = value();
      setLinear(draft.current);
      setMode(next);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <div
      className="scrim"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Editor de equação"
        className="dialog equation-dialog"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
          if (e.key === "Enter" && (mode === "linear" || e.ctrlKey)) apply();
        }}
      >
        <div className="dialog-title">
          <h2>Editar equação</h2>
          <button aria-label="Fechar editor" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="tabs">
          {(["visual", "linear"] as const).map((m) => (
            <button
              key={m}
              className={mode === m ? "active" : ""}
              onClick={() => toggle(m)}
            >
              {m === "visual" ? "Notação matemática" : "Entrada linear"}
            </button>
          ))}
        </div>
        {mode === "visual" ? (
          <>
            <div className="math-host" ref={host} />
            <div className="palette">
              {[
                [":=", "\\coloneq"],
                ["a/b", "\\frac{#?}{#?}"],
                ["x²", "^{2}"],
                ["√", "\\sqrt{#?}"],
                ["π", "\\pi"],
                ["α", "\\alpha"],
                ["θ", "\\theta"],
                ["xᵢ", "_{#?}"],
              ].map(([label, latex]) => (
                <button
                  key={label}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    field.current?.insert(latex);
                    field.current?.focus();
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </>
        ) : (
          <input
            autoFocus
            className="source-input"
            aria-label="Entrada linear"
            value={linear}
            maxLength={1200}
            onChange={(e) => setLinear(e.target.value)}
          />
        )}
        <p className="hint">
          Use <code>:=</code> para definir e <code>=</code> para avaliar.
          Exemplo: <code>L := 6 m</code>.
        </p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button className="quiet" onClick={onClose}>
            Cancelar
          </button>
          <button
            className="primary"
            disabled={mode === "visual" && !ready}
            onClick={apply}
          >
            <Check size={15} />
            Aplicar
          </button>
        </div>
      </section>
    </div>
  );
}
