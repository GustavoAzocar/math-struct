import { isUnitName } from "./engine";

// Translate the visual editor's supported LaTeX into the worksheet grammar.
const words: Record<string, string> = {
  alpha: "alpha",
  beta: "beta",
  gamma: "gamma",
  delta: "delta",
  omega: "omega",
  theta: "theta",
  sigma: "sigma",
  zeta: "zeta",
  phi: "phi",
  pi: "pi",
  cdot: "*",
  times: "*",
  div: "/",
  sin: "sin",
  cos: "cos",
  tan: "tan",
  ln: "ln",
  log: "log",
  exp: "exp",
  min: "min",
  max: "max",
  coloneq: ":=",
  coloneqq: ":=",
  colon: ":",
  lparen: "(",
  rparen: ")",
  lbrack: "[",
  rbrack: "]",
};
export function fromLatex(latex: string): string {
  const s = latex
    .replace(/\\(?:left|right|mleft|mright)\b/g, "")
    .replace(/\\(?:,|;|:|!|quad\b|qquad\b| )|~/g, " ")
    .replaceAll("{,}", ",")
    .replaceAll("\\_", "_")
    .replaceAll("\\mathpunct{,}", ",");
  let i = 0;
  function group(depth: number): string {
    while (s[i] === " ") i++;
    if (s[i] !== "{") {
      if (i >= s.length) throw new Error("Expressão incompleta.");
      return s[i++];
    }
    i++;
    return read(true, depth + 1);
  }
  function read(braced: boolean, depth: number): string {
    if (depth > 60) throw new Error("Expressão muito profunda.");
    let out = "";
    while (i < s.length) {
      const c = s[i++];
      if (c === "}") {
        if (!braced) throw new Error("Chaves desequilibradas.");
        return out;
      }
      if (c === "{") {
        out += read(true, depth + 1);
        continue;
      }
      if (c === "^") {
        out += "^(" + group(depth) + ")";
        continue;
      }
      if (c === "_") {
        out += "_" + group(depth).trim().replaceAll("@", "");
        continue;
      }
      if (c !== "\\") {
        out += c;
        continue;
      }
      const cmd = /^[A-Za-z]+/.exec(s.slice(i))?.[0] ?? "";
      if (!cmd) throw new Error("Comando LaTeX não reconhecido.");
      i += cmd.length;
      if (["frac", "dfrac", "tfrac"].includes(cmd)) {
        const a = group(depth),
          b = group(depth);
        out += "((" + a + ")/(" + b + "))";
      } else if (cmd === "sqrt") out += "sqrt(" + group(depth) + ")";
      else if (cmd === "mathrm") {
        const styled = group(depth);
        out += isUnitName(styled) ? "@" + styled : styled;
      } else if (
        [
          "mathit",
          "operatorname",
          "text",
          "mathnormal",
          "mathbf",
          "mathbin",
          "mathrel",
        ].includes(cmd)
      )
        out += group(depth);
      else if (words[cmd] !== undefined) out += words[cmd];
      else throw new Error(`Comando LaTeX ainda não suportado: \\${cmd}.`);
    }
    if (braced) throw new Error("Expressão incompleta.");
    return out;
  }
  return read(false, 0)
    .replace(/\s+/g, " ")
    .replace(/\s*:\s*=\s*/g, " := ")
    .trim();
}
