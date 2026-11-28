import type { Point } from "../core/model";
import {
  rulerUnits,
  type Alignment,
  type Axis,
  type Guide,
  type RulerUnit,
} from "./layout";

interface Props {
  count: number;
  busy: boolean;
  unit: RulerUnit;
  rulers: boolean;
  guides: readonly Guide[];
  line: number;
  amount: string;
  mark: Point | null;
  onUnit: (value: RulerUnit) => void;
  onRulers: (value: boolean) => void;
  onAlign: (mode: Alignment) => void;
  onDistribute: (axis: Axis) => void;
  onAddGuide: (axis: Axis) => void;
  onClearGuides: () => void;
  onAlignGuide: (axis: Axis) => void;
  onLine: (value: number) => void;
  onAmount: (value: string) => void;
  onSpace: (remove: boolean) => void;
  onClose: () => void;
}
export function LayoutTools(p: Props) {
  return (
    <section className="layout-tools" aria-label="Organização de regiões">
      <div className="layout-heading">
        <strong>Organizar regiões</strong>
        <span>{p.count} selecionada(s)</span>
        <button aria-label="Fechar organização" onClick={p.onClose}>
          ×
        </button>
      </div>
      <div className="layout-controls">
        <fieldset disabled={p.busy}>
          <legend>Alinhar · mínimo 2 regiões</legend>
          <div className="layout-buttons">
            {(
              [
                ["left", "À esquerda"],
                ["center-x", "Centro horizontal"],
                ["right", "À direita"],
                ["top", "Ao topo"],
                ["center-y", "Centro vertical"],
                ["bottom", "À base"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                disabled={p.count < 2}
                aria-label={"Alinhar " + label.toLocaleLowerCase("pt-BR")}
                onClick={() => p.onAlign(mode)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="layout-buttons">
            <button disabled={p.count < 3} onClick={() => p.onDistribute("x")}>
              Distribuir horizontalmente
            </button>
            <button disabled={p.count < 3} onClick={() => p.onDistribute("y")}>
              Distribuir verticalmente
            </button>
          </div>
          <small>
            Distribuição: mínimo 3 regiões; espaços livres iguais entre as
            bordas; extremos fixos.
          </small>
        </fieldset>
        <fieldset disabled={p.busy}>
          <legend>Espaço vertical · coordenadas do documento</legend>
          <label>
            Linha Y (px lógicos)
            <input
              type="number"
              min="0"
              max={Number.MAX_SAFE_INTEGER}
              step="any"
              value={p.line}
              onChange={(e) => {
                if (
                  Number.isFinite(e.target.valueAsNumber) &&
                  e.target.valueAsNumber >= 0
                )
                  p.onLine(e.target.valueAsNumber);
              }}
            />
          </label>
          <label>
            Espaço (px lógicos)
            <input
              type="number"
              min="0.01"
              step="any"
              value={p.amount}
              onChange={(e) => p.onAmount(e.target.value)}
            />
          </label>
          <div className="layout-buttons">
            <button
              disabled={!p.mark}
              onClick={() => p.mark && p.onLine(p.mark.y)}
            >
              Usar ponto de inserção
            </button>
            <button onClick={() => p.onSpace(false)}>Inserir espaço</button>
            <button onClick={() => p.onSpace(true)}>Retirar espaço…</button>
          </div>
          <small>
            Move todas as regiões com topo na linha ou abaixo dela. A retirada
            abre uma prévia antes de aplicar.
          </small>
        </fieldset>
        <fieldset disabled={p.busy}>
          <legend>Réguas e guias · auxiliares de visualização</legend>
          <label className="layout-checkbox">
            <input
              type="checkbox"
              checked={p.rulers}
              onChange={(e) => p.onRulers(e.target.checked)}
            />
            Mostrar réguas
          </label>
          <label>
            Unidade da régua
            <select
              value={p.unit}
              onChange={(e) => p.onUnit(e.target.value as RulerUnit)}
            >
              {Object.entries(rulerUnits).map(([id, u]) => (
                <option key={id} value={id}>
                  {u.name}
                </option>
              ))}
            </select>
          </label>
          <div className="layout-buttons">
            <button onClick={() => p.onAddGuide("x")}>
              Adicionar guia vertical
            </button>
            <button onClick={() => p.onAddGuide("y")}>
              Adicionar guia horizontal
            </button>
          </div>
          <div className="layout-buttons">
            <button
              disabled={!p.count || !p.guides.some((g) => g.axis === "x")}
              onClick={() => p.onAlignGuide("x")}
            >
              Alinhar à guia vertical
            </button>
            <button
              disabled={!p.count || !p.guides.some((g) => g.axis === "y")}
              onClick={() => p.onAlignGuide("y")}
            >
              Alinhar à guia horizontal
            </button>
            <button disabled={!p.guides.length} onClick={p.onClearGuides}>
              Limpar guias
            </button>
          </div>
          <small>
            Arraste as guias ou use setas (Shift: 8 px); Delete remove a guia em
            foco. Alinhar usa a última guia de cada direção.
          </small>
        </fieldset>
      </div>
    </section>
  );
}
