import { useState } from "react";
import Navegacao from "./components/Navegacao";
import type { Tela } from "./components/Navegacao";
import { MODULOS } from "./data/modulos";
import type { Fase } from "./data/modulos";
import TelaFase from "./pages/Fase";
import Inicio from "./pages/Inicio";
import Painel from "./pages/Painel";
import Trilha from "./pages/Trilha";
import { lerExecutadas } from "./services/progresso";

export default function App() {
  const [tela, setTela] = useState<Tela>(
    lerExecutadas().length === 0 ? "inicio" : "painel",
  );
  const [fase, setFase] = useState<Fase | null>(null);

  if (fase !== null) {
    return (
      <TelaFase
        key={fase.id}
        fase={fase}
        aoVoltar={() => {
          setFase(null);
          if (tela === "inicio") setTela("painel");
        }}
      />
    );
  }

  if (tela === "inicio") {
    return <Inicio aoComecar={() => setFase(MODULOS[0].fases[0])} />;
  }

  return (
    <>
      <Navegacao tela={tela} aoTrocar={setTela} />
      {tela === "painel" ? (
        <Painel aoAbrir={setFase} aoVerTrilha={() => setTela("trilha")} />
      ) : (
        <Trilha aoAbrir={setFase} />
      )}
    </>
  );
}
