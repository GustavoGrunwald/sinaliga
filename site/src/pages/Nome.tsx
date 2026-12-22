import { useState } from "react";
import Pratica from "../components/Pratica";

function paraLetras(nome: string) {
  return nome
    .normalize("NFD")
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .split("");
}

export default function Nome() {
  const [nome, setNome] = useState("");
  const [letras, setLetras] = useState<string[] | null>(null);
  const [terminou, setTerminou] = useState(false);

  if (terminou) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <h1 className="text-3xl font-bold">Muito prazer, {nome}!</h1>
      </main>
    );
  }

  if (letras) {
    return <Pratica letras={letras} aoTerminar={() => setTerminou(true)} />;
  }

  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-8">
      <h1 className="text-3xl font-bold">Qual é o seu nome?</h1>
      <form
        onSubmit={(evento) => {
          evento.preventDefault();
          const lista = paraLetras(nome);
          if (lista.length > 0) setLetras(lista);
        }}
        className="flex gap-2"
      >
        <input
          value={nome}
          onChange={(evento) => setNome(evento.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2"
        />
        <button
          type="submit"
          className="rounded-lg border border-gray-300 px-4 py-2"
        >
          Começar
        </button>
      </form>
    </main>
  );
}
