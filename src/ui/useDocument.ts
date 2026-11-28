import { useCallback, useEffect, useReducer, useState } from "react";
import { deserialize, serialize } from "../core/file";
import { FORMAT_VERSION, type Worksheet } from "../core/model";
import { beam } from "../data/examples";
const key = `openstruct.mathstruct.v${FORMAT_VERSION}.draft`;
const legacyKey = "openstruct.mathstruct.v1.draft";
type History = {
  doc: Worksheet;
  past: Worksheet[];
  future: Worksheet[];
  group?: string;
};
type Action =
  | { type: "edit"; change: (d: Worksheet) => Worksheet; group?: string }
  | { type: "reset"; doc: Worksheet }
  | { type: "saveAs"; source: Worksheet; copy: Worksheet }
  | { type: "undo" | "redo" | "end" };
function reduce(s: History, a: Action): History {
  if (a.type === "reset") return { doc: a.doc, past: [], future: [] };
  if (a.type === "saveAs") {
    // Earlier edits and edits made while the save dialog was open belong to the new file.
    const reidentify = (d: Worksheet) =>
      d === a.source ? a.copy : { ...d, documentId: a.copy.documentId };
    return {
      ...s,
      doc: reidentify(s.doc),
      past: s.past.map(reidentify),
      future: s.future.map(reidentify),
    };
  }
  if (a.type === "end") return s.group ? { ...s, group: undefined } : s;
  if (a.type === "undo")
    return s.past.length
      ? {
          doc: s.past.at(-1)!,
          past: s.past.slice(0, -1),
          future: [s.doc, ...s.future],
        }
      : s;
  if (a.type === "redo")
    return s.future.length
      ? {
          doc: s.future[0],
          past: [...s.past, s.doc],
          future: s.future.slice(1),
        }
      : s;
  if (a.type === "edit") {
    const doc = a.change(s.doc);
    if (doc === s.doc) return s;
    return {
      doc,
      past:
        a.group && a.group === s.group ? s.past : [...s.past.slice(-79), s.doc],
      future: [],
      group: a.group,
    };
  }
  return s;
}
function initial(): History {
  let doc: Worksheet;
  try {
    const data = localStorage.getItem(key) ?? localStorage.getItem(legacyKey);
    doc = data ? deserialize(data) : beam();
  } catch {
    doc = beam();
  }
  return { doc, past: [], future: [] };
}
export function useDocument() {
  const [history, dispatch] = useReducer(reduce, undefined, initial);
  const [draftStatus, setDraftStatus] = useState("Rascunho local");
  useEffect(() => {
    try {
      localStorage.setItem(key, serialize(history.doc));
      setDraftStatus("Rascunho salvo neste dispositivo");
    } catch {
      setDraftStatus("Rascunho indisponível. Salve o arquivo.");
    }
  }, [history.doc]);
  const edit = useCallback(
    (change: (d: Worksheet) => Worksheet, group?: string) =>
      dispatch({ type: "edit", change, group }),
    [],
  );
  return { history, dispatch, edit, draftStatus };
}
