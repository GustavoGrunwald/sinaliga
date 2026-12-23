import { useState } from "react";
import type { Fase } from "../data/modulos";
import {
  faseAtual,
  lerNomeUsuario,
  marcarExecutada,
  salvarNomeUsuario,
} from "../services/progresso";
import { corDaFase, corDaPosicao } from "../components/cores";
import { Voltar } from "../components/Icones";
import Pratica from "../components/Pratica";

type Props = {
  fase: Fase;
  aoAbrir: (fase: Fase) => void;
  aoVoltar: () => void;
};

function Cabecalho({
  titulo,
  aoVoltar,
}: {
  titulo: string;
  aoVoltar: () => void;
}) {
  return (
    <header className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-6 md:px-8">
      <button
        onClick={aoVoltar}
        className="flex min-h-14 items-center gap-2 bg-neutro px-5 text-xl font-bold"
      >
        <Voltar className="size-5" />
        Voltar
      </button>
      <p className="text-xl font-bold text-apagado">{titulo}</p>
    </header>
  );
}

function paraLetras(nome: string) {
  return nome
    .normalize("NFD")
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .split("");
}

export default function Fase({ fase, aoAbrir, aoVoltar }: Props) {
  const [nome, setNome] = useState(lerNomeUsuario());
  const [iniciou, setIniciou] = useState(
    fase.tipo === "letras" || (fase.tipo === "prova" && nome !== ""),
  );
  const [terminou, setTerminou] = useState(false);
  const letras = fase.tipo === "letras" ? fase.letras : paraLetras(nome);

  if (terminou) {
    const proxima = faseAtual();
    return (
      <main className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-10 px-5 py-12 md:px-8">
        <h1 className="text-6xl font-extrabold tracking-tight motion-safe:animate-subir md:text-8xl">
          {fase.tipo === "letras"
            ? `${fase.titulo} completa`
            : `Muito prazer, ${nome}!`}
        </h1>
        <ol className="flex items-end gap-2">
          {letras.map((l, i) => (
            <li
              key={i}
              style={{
                height: `${64 + i * 20}px`,
                animationDelay: `${150 + i * 70}ms`,
              }}
              className={`${corDaPosicao(i)} flex max-w-16 flex-1 justify-center pt-3 text-xl font-extrabold motion-safe:animate-subir md:text-3xl`}
            >
              {l}
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2">
          {proxima !== undefined && (
            <button
              onClick={() => aoAbrir(proxima)}
              autoFocus
              className="min-h-14 bg-tinta px-10 text-xl font-bold text-white"
            >
              Continuar: {proxima.titulo}
            </button>
          )}
          <button
            onClick={aoVoltar}
            autoFocus={proxima === undefined}
            className={
              proxima !== undefined
                ? "min-h-14 bg-neutro px-8 text-xl font-bold"
                : "min-h-14 bg-tinta px-10 text-xl font-bold text-white"
            }
          >
            Ver a trilha
          </button>
        </div>
      </main>
    );
  }

  if (!iniciou) {
    const previa = paraLetras(nome);
    return (
      <>
        <Cabecalho titulo={fase.titulo} aoVoltar={aoVoltar} />
        <main className="mx-auto flex max-w-6xl flex-col gap-8 px-5 pb-12 md:px-8">
          <div className="flex flex-col gap-4 motion-safe:animate-subir">
            <h1 className="text-6xl font-extrabold tracking-tight md:text-8xl">
              Qual é o seu nome?
            </h1>
            <p className="max-w-2xl text-xl md:text-2xl">
              Você vai fazer cada letra do seu nome em Libras, com a foto de
              ajuda.
            </p>
          </div>
          <form
            onSubmit={(evento) => {
              evento.preventDefault();
              if (paraLetras(nome).length === 0) return;
              salvarNomeUsuario(nome);
              setIniciou(true);
            }}
            className="flex flex-col gap-2 motion-safe:animate-subir [animation-delay:80ms] md:flex-row"
          >
            <label htmlFor="nome" className="sr-only">
              Seu nome
            </label>
            <input
              id="nome"
              autoFocus
              autoComplete="given-name"
              value={nome}
              onChange={(evento) => setNome(evento.target.value)}
              className="min-h-14 border-2 border-tinta bg-white px-5 text-2xl font-bold outline-tinta focus-visible:outline-4 focus-visible:outline-offset-2 md:w-[28rem]"
            />
            <button
              type="submit"
              className="min-h-14 bg-tinta px-10 text-xl font-bold text-white"
            >
              Começar
            </button>
          </form>
          {previa.length > 0 && (
            <ol className="flex flex-wrap gap-2" aria-hidden="true">
              {previa.map((l, i) => (
                <li
                  key={`${i}-${l}`}
                  className={`${corDaPosicao(i)} flex size-16 items-center justify-center text-3xl font-extrabold motion-safe:animate-aparecer`}
                >
                  {l}
                </li>
              ))}
            </ol>
          )}
        </main>
      </>
    );
  }
  return (
    <>
      <Cabecalho titulo={fase.titulo} aoVoltar={aoVoltar} />
      <Pratica
        letras={letras}
        mostrarFoto={fase.tipo !== "prova"}
        modo={fase.tipo === "letras" ? "aula" : "nome"}
        cor={corDaFase(fase.id)}
        aoTerminar={() => {
          marcarExecutada(fase.id);
          setTerminou(true);
        }}
      />
    </>
  );
}
