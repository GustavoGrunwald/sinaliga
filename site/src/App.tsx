import { useState } from "react";
import Aula from "./pages/Aula";
import Nome from "./pages/Nome";

export default function App() {
  const [tela, setTela] = useState<"aulas" | "nome">("aulas");

  return (
    <>
      <nav className="flex justify-center gap-4 pt-4">
        <button onClick={() => setTela("aulas")}>Aulas</button>
        <button onClick={() => setTela("nome")}>Soletrar meu nome</button>
      </nav>
      {tela === "aulas" ? <Aula /> : <Nome />}
    </>
  );
}
