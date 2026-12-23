import { useState } from "react";
import { MODULOS } from "./data/modulos";
import type { Fase } from "./data/modulos";
import TelaFase from "./pages/Fase";
import Inicio from "./pages/Inicio";
import Trilha from "./pages/Trilha";
import { lerExecutadas } from "./services/progresso";

export default function App() {
  const [comecou, setComecou] = useState(lerExecutadas().length > 0);
  const [fase, setFase] = useState<Fase | null>(null);

  if (fase !== null) {
    return (
      <TelaFase
        key={fase.id}
        fase={fase}
        aoAbrir={setFase}
        aoVoltar={() => setFase(null)}
      />
    );
  }

  if (!comecou) {
    return (
      <Inicio
        aoComecar={() => {
          setComecou(true);
          setFase(MODULOS[0].fases[0]);
        }}
      />
    );
  }

  return <Trilha aoAbrir={setFase} />;
}
