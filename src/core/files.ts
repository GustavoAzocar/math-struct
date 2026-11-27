import { invoke, isTauri } from "@tauri-apps/api/core";
import { deserialize, fileName, MAX_FILE_BYTES, serialize } from "./file";
import type { Worksheet } from "./model";

const filters = [{ name: "MathStruct", extensions: ["mathstruct"] }];
export async function openNative() {
  const { open } = await import("@tauri-apps/plugin-dialog");
  const path = await open({ multiple: false, filters });
  if (!path) return null;
  const { readTextFile, stat } = await import("@tauri-apps/plugin-fs");
  if ((await stat(path)).size > MAX_FILE_BYTES)
    throw new Error("O arquivo excede 16 MiB.");
  return { doc: deserialize(await readTextFile(path)), path };
}
export async function saveDocument(
  doc: Worksheet,
  previous: string | null,
  asCopy = false,
) {
  const data = serialize(doc);
  if (new Blob([data]).size > MAX_FILE_BYTES)
    throw new Error("O arquivo excede 16 MiB.");
  if (isTauri()) {
    const { save } = await import("@tauri-apps/plugin-dialog");
    const path =
      (!asCopy && previous) ||
      (await save({ defaultPath: fileName(doc.title), filters }));
    if (!path) return { saved: false, path: previous };
    await invoke("save_worksheet", { path, data });
    return { saved: true, path };
  }
  const url = URL.createObjectURL(
    new Blob([data], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName(doc.title);
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
  return { saved: true, path: null };
}
export { isTauri };
