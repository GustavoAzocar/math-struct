import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { MathfieldElement } from "mathlive";
import { EditorFrame, type ActiveEditor } from "./InlineEditor";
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
export function VisualEditor({
  source,
  onDraft,
  ...actions
}: ActiveEditor & { source: string }) {
  const host = useRef<HTMLDivElement>(null),
    field = useRef<MathfieldElement | null>(null);
  const [error, setError] = useState(""),
    [ready, setReady] = useState(false);
  const [linear, setLinear] = useState(source),
    [mode, setMode] = useState<"visual" | "linear">("visual");
  const draft = useRef(source),
    initialLatex = useRef("");
  useEffect(() => {
    if (mode !== "visual") return;
    let active = true;
    void customElements.whenDefined("math-field").then(() => {
      if (!active || !host.current) return;
      const input = document.createElement("math-field") as MathfieldElement;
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
      initialLatex.current = input.getValue();
      setReady(true);
      input.focus();
    });
    return () => {
      active = false;
      field.current = null;
    };
  }, [mode]);
  function value() {
    if (mode === "linear") return linear;
    const latex = field.current?.getValue() ?? "";
    return latex === initialLatex.current ? draft.current : fromLatex(latex);
  }
  function read() {
    const s = value();
    if (s.length > 1200) throw new Error("A equação excede 1200 caracteres.");
    if (s !== source && s.trim()) tree(statement(s).body);
    return { source: s };
  }
  function toggle(next: "linear" | "visual") {
    if (mode === next) return;
    try {
      draft.current = value();
      setLinear(draft.current);
      setReady(false);
      setMode(next);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <EditorFrame
      {...actions}
      name="Editor de equação"
      read={read}
      ready={mode === "linear" || ready}
      tools={
        <>
          {(["visual", "linear"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              title={m === "visual" ? "Notação matemática" : "Entrada linear"}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => toggle(m)}
            >
              {m === "visual" ? "Notação matemática" : "Entrada linear"}
            </button>
          ))}
        </>
      }
    >
      {mode === "visual" ? (
        <>
          <div
            className="math-host"
            ref={host}
            onInput={() => {
              const latex = field.current?.getValue() ?? "";
              let source = latex;
              try {
                source = value();
              } catch {
                /* An unfinished template can still be edited. */
              }
              onDraft({ source });
            }}
          />
          <details className="math-symbols">
            <summary>Símbolos</summary>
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
                  type="button"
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
          </details>
        </>
      ) : (
        <input
          autoFocus
          className="source-input"
          aria-label="Entrada linear"
          value={linear}
          maxLength={1200}
          onChange={(e) => {
            setLinear(e.target.value);
            onDraft({ source: e.target.value });
          }}
        />
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </EditorFrame>
  );
}
