import { cp, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const from = new URL("node_modules/mathlive/", root);
const to = new URL("public/mathfield/", root);
await mkdir(to, { recursive: true });
await cp(new URL("mathlive.min.js", from), new URL("mathlive.min.js", to));
await mkdir(new URL("fonts/", to), { recursive: true });
await cp(
  fileURLToPath(new URL("fonts/", from)),
  fileURLToPath(new URL("fonts/", to)),
  { recursive: true },
);

const notices = new URL("licenses/", to);
await mkdir(notices, { recursive: true });
const licenses = {
  "MathStruct.txt": "LICENSE",
  "MathLive.txt": "node_modules/mathlive/LICENSE.txt",
  "mathjs.txt": "node_modules/mathjs/LICENSE",
  "mathjs-NOTICE.txt": "node_modules/mathjs/NOTICE",
  "mathjs-bundle.txt": "node_modules/mathjs/lib/browser/math.js.LICENSE.txt",
  "Inter.txt": "node_modules/@fontsource-variable/inter/LICENSE",
  "React.txt": "node_modules/react/LICENSE",
  "ReactDOM.txt": "node_modules/react-dom/LICENSE",
  "Lucide.txt": "node_modules/lucide-react/LICENSE",
};
for (const [name, source] of Object.entries(licenses))
  await cp(new URL(source, root), new URL(name, notices));
