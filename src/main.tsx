import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter/wght.css";
import { App } from "./ui/App";
import "./style.css";

void customElements.whenDefined("math-field").then(() => {
  const Field = customElements.get("math-field") as unknown as {
    fontsDirectory: string;
    soundsDirectory: string | null;
  };
  Field.fontsDirectory = new URL(
    import.meta.env.BASE_URL + "mathfield/fonts/",
    document.baseURI,
  ).href;
  Field.soundsDirectory = null;
});
createRoot(document.getElementById("root")!).render(<App />);
