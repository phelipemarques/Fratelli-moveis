/* Ponto de entrada do HTML avulso: renderiza a mesma página do app no navegador. */
import { createRoot } from "react-dom/client";
import Home from "@/app/page";

createRoot(document.getElementById("root")!).render(<Home />);
