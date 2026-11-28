import beamFile from "../../examples/viga-biapoiada.mathstruct?raw";
import oscillatorFile from "../../examples/oscilador-amortecido.mathstruct?raw";
import { deserialize } from "../core/file";

export function beam() {
  return deserialize(beamFile);
}

export function oscillator() {
  return deserialize(oscillatorFile);
}
