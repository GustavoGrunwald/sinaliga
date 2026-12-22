import { corDaFase } from "../components/cores";
import { Check } from "../components/Icones";
import { legenda } from "../components/textos";
import type { Fase } from "../data/modulos";
import {
  definirEstado,
  faseAtual,
  lerNomeUsuario,
  moduloAtual,
} from "../services/progresso";

type Props = {
  aoAbrir: (fase: Fase) => void;
  aoVerTrilha: () => void;
};

const ROTULO = { feita: "feita", atual: "agora", bloqueada: "bloqueada" };

export default function Painel({ aoAbrir, aoVerTrilha }: Props) {
  const nome = lerNomeUsuario();
  const atual = faseAtual();
  const modulo = moduloAtual();
  const feitas = modulo.fases.filter(
    (fase) => definirEstado(fase.id) === "feita",
  ).length;

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-5 pt-6 pb-12 md:px-8 md:pt-10">
      <h1 className="text-6xl font-extrabold tracking-tight motion-safe:animate-subir md:text-8xl">
        {nome !== "" ? `Olá, ${nome}!` : "Olá!"}
      </h1>

      <div className="grid gap-2 md:grid-cols-[3fr_2fr]">
        {atual !== undefined ? (
          <button
            onClick={() => aoAbrir(atual)}
            className={`${corDaFase(atual.id)} flex min-h-72 flex-col justify-between gap-6 p-6 text-left motion-safe:animate-subir [animation-delay:80ms] md:p-8`}
          >
            <span className="text-xl font-bold">Continuar</span>
            <span className="flex flex-col gap-1">
              <span className="text-5xl font-extrabold tracking-tight md:text-7xl">
                {atual.titulo}
              </span>
              <span className="text-2xl">{legenda(atual)}</span>
            </span>
            <span className="self-start rounded-full bg-tinta px-6 py-3 text-xl font-bold text-white">
              Começar
            </span>
          </button>
        ) : (
          <div className="flex min-h-72 flex-col justify-end bg-neutro p-6 motion-safe:animate-subir md:p-8">
            <p className="text-3xl font-extrabold md:text-4xl">
              Você terminou tudo o que temos por enquanto.
            </p>
          </div>
        )}

        <section className="flex flex-col justify-between gap-6 bg-white p-6 motion-safe:animate-subir [animation-delay:160ms] md:p-8">
          <div>
            <p className="text-xl font-bold text-apagado">Seu módulo</p>
            <h2 className="text-3xl font-extrabold">{modulo.titulo}</h2>
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-2xl font-bold">
              {feitas} de {modulo.fases.length} fases
            </p>
            <ol className="flex gap-1">
              {modulo.fases.map((fase) => {
                const estado = definirEstado(fase.id);
                const estilo =
                  estado === "feita"
                    ? corDaFase(fase.id)
                    : estado === "atual"
                      ? `${corDaFase(fase.id)} rounded-full`
                      : "bg-neutro";
                return (
                  <li
                    key={fase.id}
                    className={`flex h-10 flex-1 items-center justify-center ${estilo}`}
                  >
                    {estado === "feita" && <Check className="size-4" />}
                    <span className="sr-only">
                      {fase.titulo}, {ROTULO[estado]}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          <button
            onClick={aoVerTrilha}
            className="min-h-14 self-start bg-neutro px-6 text-xl font-bold"
          >
            Ver a trilha
          </button>
        </section>
      </div>
    </main>
  );
}
