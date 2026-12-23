import type { CSSProperties } from "react";
import { corDaFase } from "../components/cores";
import { Cadeado, Check } from "../components/Icones";
import { legenda } from "../components/textos";
import { MODULOS } from "../data/modulos";
import type { Fase } from "../data/modulos";
import { definirEstado } from "../services/progresso";
import type { Estado } from "../services/progresso";

type Props = {
  aoAbrir: (fase: Fase) => void;
};

const ROTULO: Record<Estado, string> = {
  feita: "feita",
  atual: "agora",
  bloqueada: "bloqueada",
};

function estiloDoDegrau(fase: Fase, estado: Estado) {
  if (estado === "bloqueada")
    return "cursor-not-allowed bg-neutro text-apagado";
  if (estado === "atual") return `${corDaFase(fase.id)} rounded-3xl`;
  return corDaFase(fase.id);
}

export default function Trilha({ aoAbrir }: Props) {
  return (
    <>
      <header className="mx-auto flex max-w-6xl px-5 py-6 md:px-8">
        <p className="min-h-12 text-3xl font-extrabold tracking-tight">
          Sinaliga
        </p>
      </header>
      <main className="mx-auto flex max-w-6xl flex-col gap-12 px-5 pt-6 pb-12 md:px-8 md:pt-10 md:pb-16">
        {MODULOS.map((modulo, m) => {
          const aberto = modulo.fases.some(
            (fase) => definirEstado(fase.id) !== "bloqueada",
          );

          if (!aberto) {
            return (
              <section
                key={modulo.id}
                className="flex flex-wrap items-center gap-x-6 gap-y-2 bg-neutro p-6 text-apagado"
              >
                <Cadeado className="size-7 shrink-0" />
                <div>
                  <p className="text-lg font-bold">Módulo {m + 1}, bloqueado</p>
                  <h2 className="text-2xl font-extrabold md:text-3xl">
                    {modulo.titulo}
                  </h2>
                </div>
                <p className="text-xl md:ml-auto">
                  {modulo.fases.length === 0
                    ? "Em breve"
                    : "Termine o módulo anterior"}
                </p>
              </section>
            );
          }

          return (
            <section key={modulo.id} className="flex flex-col gap-8">
              <div className="motion-safe:animate-subir">
                <p className="text-xl font-bold text-apagado">Módulo {m + 1}</p>
                <h1 className="text-6xl font-extrabold tracking-tight md:text-8xl">
                  {modulo.titulo}
                </h1>
              </div>

              <ol className="flex flex-col gap-2 md:flex-row md:items-end">
                {modulo.fases.map((fase, i) => {
                  const estado = definirEstado(fase.id);
                  const estilo = {
                    animationDelay: `${100 + i * 60}ms`,
                    "--degrau": `${160 + i * 36}px`,
                  } as CSSProperties;

                  return (
                    <li
                      key={fase.id}
                      style={estilo}
                      className="motion-safe:animate-subir md:flex-1"
                    >
                      <button
                        disabled={estado === "bloqueada"}
                        onClick={() => aoAbrir(fase)}
                        className={`flex min-h-28 w-full flex-col justify-between gap-3 p-4 text-left md:h-(--degrau) ${estiloDoDegrau(fase, estado)}`}
                      >
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-2xl font-extrabold">
                            {fase.titulo}
                          </span>
                          {estado === "feita" && (
                            <Check className="size-6 shrink-0" />
                          )}
                          {estado === "bloqueada" && (
                            <Cadeado className="size-5 shrink-0" />
                          )}
                        </span>
                        <span className="flex flex-col items-start gap-2">
                          <span className="text-xl">{legenda(fase)}</span>
                          {estado === "atual" && (
                            <span className="rounded-full bg-tinta px-4 py-1 text-lg font-bold text-white">
                              Começar
                            </span>
                          )}
                        </span>
                        <span className="sr-only">, {ROTULO[estado]}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </main>
    </>
  );
}
