import { describe, expect, it } from "vitest";
import {
  fitCamera,
  SCROLL_WINDOW,
  scrollOrigin,
  zoomOrigin,
} from "../src/ui/viewport";

describe("projeção da área livre", () => {
  it("preserva o ponto sob o cursor apesar do arredondamento da barra de rolagem", () => {
    const pointer = 137.25,
      world = 3875.4;
    let origin = -32;
    for (const z of [1.1, 1.2, 1.3, 1.2, 1.1, 1, 0.9, 0.8, 0.7]) {
      const corner = world - pointer / z;
      origin = zoomOrigin(corner, origin, z);
      const scroll = Math.round((corner - origin) * z);
      expect((world - origin) * z - scroll).toBeCloseTo(pointer, 8);
    }
  });

  it("enquadra um grupo distante pela extensão ocupada em cada eixo", () => {
    const bounds = {
      left: 86_400_000,
      top: 47_200_000,
      right: 86_402_200,
      bottom: 47_201_100,
    };
    const fit = fitCamera(bounds, 944, 544);
    expect(fit.scale).toBeCloseTo(0.4, 10);
    expect((bounds.left - fit.corner.x) * fit.scale).toBeCloseTo(32);
    expect((bounds.top - fit.corner.y) * fit.scale).toBeCloseTo(52);
    for (const start of [fit.corner.x, fit.corner.y]) {
      const px = (start - scrollOrigin(start, -32, fit.scale)) * fit.scale;
      expect(px).toBeGreaterThanOrEqual(0);
      expect(px).toBeLessThan(SCROLL_WINDOW);
    }
  });
});
