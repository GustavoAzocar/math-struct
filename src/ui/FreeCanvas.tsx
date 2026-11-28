import {
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type Ref,
} from "react";
import { blockHeight, clamp, type Block, type Point } from "../core/model";
import { RegionLayer, type RegionProps } from "./Paper";

export interface FreeCanvasHandle {
  insertionPoint(): Point;
  reveal(point: Point): void;
}

const GUTTER = 32;
const MARGIN = 512;
// Browsers cap the size of a scrollable element. Slide a local window over the
// document so a distant region never needs an equally large CSS coordinate.
const WINDOW = 1024 * 1024;
const ZERO = { x: 0, y: 0 };

function windowStart(position: number, base: number) {
  const local = position - base;
  if ((local < WINDOW / 4 && base > 0) || local > (WINDOW * 3) / 4)
    return Math.max(0, Math.floor((position - WINDOW / 2) / MARGIN) * MARGIN);
  return base;
}

export function FreeCanvas({
  ref,
  blocks,
  outlines,
  scale = 1,
  ...actions
}: RegionProps & {
  ref: Ref<FreeCanvasHandle>;
  blocks: readonly Block[];
  outlines: boolean;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const [base, setBase] = useState(ZERO);
  const [destination, setDestination] = useState<Point | null>(null);
  const [focused, setFocused] = useState<string>();
  const layout = useMemo(() => {
    let width = 0,
      height = 0;
    const regions = blocks.map((block) => {
      const right = block.x + block.w,
        bottom = block.y + blockHeight(block);
      width = Math.max(width, right);
      height = Math.max(height, bottom);
      return { block, right, bottom };
    });
    return { width, height, regions };
  }, [blocks]);
  const origin = { x: base.x - GUTTER, y: base.y - GUTTER };
  const left = origin.x + view.x / scale,
    top = origin.y + view.y / scale;
  const right = left + view.w / scale,
    bottom = top + view.h / scale;

  function extent(end: number, offset: number, viewportEnd: number) {
    const wanted = Math.max(end, viewportEnd) - offset + MARGIN;
    return Math.min(WINDOW, Math.ceil(wanted / MARGIN) * MARGIN);
  }
  const width = extent(
    layout.width,
    origin.x,
    Math.max(right, (destination?.x ?? left) + view.w / scale),
  );
  const height = extent(
    layout.height,
    origin.y,
    Math.max(bottom, (destination?.y ?? top) + view.h / scale),
  );

  function readViewport() {
    const el = stage.current;
    if (!el) return;
    const next = {
      x: el.scrollLeft,
      y: el.scrollTop,
      w: el.clientWidth,
      h: el.clientHeight,
    };
    setView((v) =>
      v.x === next.x && v.y === next.y && v.w === next.w && v.h === next.h
        ? v
        : next,
    );
  }
  useLayoutEffect(() => {
    readViewport();
    const observer = new ResizeObserver(readViewport);
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);

  // A reveal (or window shift) first sizes the surface, then scrolls it before paint.
  function goTo(corner: Point) {
    setBase({
      x: windowStart(corner.x, base.x),
      y: windowStart(corner.y, base.y),
    });
    setDestination(corner);
  }
  useLayoutEffect(() => {
    if (!destination) return;
    stage.current!.scrollTo(
      (destination.x - origin.x) * scale,
      (destination.y - origin.y) * scale,
    );
    readViewport();
    setDestination(null);
  }, [destination, origin.x, origin.y, scale]);

  useImperativeHandle(ref, () => ({
    insertionPoint() {
      const el = stage.current!;
      return {
        x: clamp(base.x + el.scrollLeft / scale, 0, Number.MAX_SAFE_INTEGER),
        y: clamp(base.y + el.scrollTop / scale, 0, Number.MAX_SAFE_INTEGER),
      };
    },
    reveal(p) {
      const el = stage.current!;
      const x = origin.x + el.scrollLeft / scale,
        y = origin.y + el.scrollTop / scale;
      const nearest = (v: number, start: number, size: number) =>
        v >= start + GUTTER && v <= start + size / scale - GUTTER
          ? start
          : Math.max(-GUTTER, v - GUTTER);
      const next = {
        x: nearest(p.x, x, el.clientWidth),
        y: nearest(p.y, y, el.clientHeight),
      };
      if (next.x !== x || next.y !== y) goTo(next);
    },
  }));
  const visible = layout.regions
    .filter(
      (r) =>
        r.block.id === actions.selected ||
        r.block.id === focused ||
        (r.block.x <= right + MARGIN &&
          r.right >= left - MARGIN &&
          r.block.y <= bottom + MARGIN &&
          r.bottom >= top - MARGIN),
    )
    .map((r) => r.block);
  return (
    <div
      className="stage free-stage"
      ref={stage}
      aria-label="Área de cálculo livre"
      onScroll={(e) => {
        const el = e.currentTarget;
        const x = origin.x + el.scrollLeft / scale,
          y = origin.y + el.scrollTop / scale;
        if (
          windowStart(x, base.x) !== base.x ||
          windowStart(y, base.y) !== base.y
        )
          goTo({ x, y });
        else readViewport();
      }}
      onFocusCapture={(e) =>
        setFocused(
          (e.target as HTMLElement).closest<HTMLElement>("[data-region]")
            ?.dataset.region,
        )
      }
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(undefined);
      }}
    >
      <div
        className={
          "free-frame editor-paper" + (outlines ? " regions-outlined" : "")
        }
        style={{ width: width * scale, height: height * scale }}
      >
        <div
          className={"free-surface" + (actions.grid ? " grid" : "")}
          style={{ width, height, transform: `scale(${scale})` }}
        >
          <RegionLayer
            {...actions}
            className="free-body"
            blocks={visible}
            origin={origin}
            scale={scale}
          />
          {!blocks.length && !actions.mark && base.x === 0 && base.y === 0 && (
            <span className="canvas-hint">
              Clique na área e digite uma equação.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
