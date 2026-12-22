import { useState } from "react";
import Pratica from "../components/Pratica";

const AULAS = [
  ["A", "B", "C", "D", "E"],
  ["F", "G", "H", "I", "J"],
  ["K", "L", "M", "N", "O"],
  ["P", "Q", "R", "S", "T"],
  ["U", "V", "W", "X", "Y", "Z"],
];

export default function Aula() {
  const [aula, setAula] = useState(0);
  const [terminou, setTerminou] = useState(false);

  if (terminou) {
    const ultimaAula = aula === AULAS.length - 1;
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-3xl font-bold">Parabéns!</h1>
        {ultimaAula && <p>Você terminou o alfabeto.</p>}
        {!ultimaAula && (
          <button
            onClick={() => {
              setAula(aula + 1);
              setTerminou(false);
            }}
            className="rounded-lg border border-gray-300 px-4 py-2"
          >
            Próxima aula
          </button>
        )}
      </main>
    );
  }

  return (
    <Pratica
      key={aula}
      letras={AULAS[aula]}
      aoTerminar={() => setTerminou(true)}
    />
  );
}
