import type { MathfieldElement, Range, Selection } from "mathlive";

// Each MathLive offset follows an atom. A compound atom follows its children.
export function handleMathSelection(field: MathfieldElement) {
  const history: Selection[] = [];
  let last: Range | undefined;
  function reset() {
    history.length = 0;
    last = undefined;
  }
  field.addEventListener("input", reset);
  field.addEventListener("pointerdown", reset);
  field.addEventListener("blur", reset);
  field.addEventListener(
    "keydown",
    (event) => {
      if (event.isComposing || event.keyCode === 229) return;
      if (
        !event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        !["ArrowUp", "ArrowDown", "KeyP"].includes(event.code)
      ) {
        const copying =
          (event.ctrlKey || event.metaKey) && event.code === "KeyC";
        if (
          !copying &&
          !["Alt", "Control", "Meta", "Shift"].includes(event.key)
        )
          reset();
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      const selection = field.selection;
      const [start, end] = selection.ranges[0];
      if (last && (last[0] !== start || last[1] !== end)) reset();
      if (event.code === "KeyP") {
        if (start !== end)
          field.insert("\\left(#0\\right)", { selectionMode: "after" });
        reset();
        return;
      }
      if (event.code === "ArrowDown") {
        const previous = history.pop();
        if (previous) field.selection = previous;
      } else {
        if (start === end) {
          if (!field.getElementInfo(end)?.latex && end < field.lastOffset)
            field.position = end + 1;
          field.executeCommand("selectGroup");
        } else {
          field.position = end;
          field.executeCommand("moveToGroupStart");
          const first = field.position;
          field.executeCommand("moveToGroupEnd");
          const final = field.position;
          if (
            first <= start &&
            final >= end &&
            (first < start || final > end)
          ) {
            field.selection = { ranges: [[first, final]] };
          } else if (field.executeCommand("moveAfterParent")) {
            const parent = field.position;
            const depth = field.getElementInfo(parent)?.depth ?? 0;
            let before = parent - 1;
            while (
              before > 0 &&
              (field.getElementInfo(before)?.depth ?? 0) > depth
            )
              before--;
            if (before <= start && parent >= end)
              field.selection = { ranges: [[before, parent]] };
            else field.executeCommand("selectAll");
          } else field.executeCommand("selectAll");
        }
        const next = field.selection.ranges[0];
        if (next[0] !== start || next[1] !== end) history.push(selection);
      }
      last = field.selection.ranges[0];
    },
    { capture: true },
  );
}
