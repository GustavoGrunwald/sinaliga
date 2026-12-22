import { useState } from "react";
import type { Fase } from "./data/modulos";
import TelaFase from "./pages/Fase";
import Trilha from "./pages/Trilha";

export default function App() {
  const [fase, setFase] = useState<Fase | null>(null);

  if (fase === null) return <Trilha aoAbrir={setFase} />;

  return <TelaFase key={fase.id} fase={fase} aoVoltar={() => setFase(null)} />;
}
