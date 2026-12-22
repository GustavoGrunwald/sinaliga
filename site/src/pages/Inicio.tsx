import { corDaFase, corDaPosicao } from "../components/cores";
import { MODULOS, type Fase } from "../data/modulos";

type Props = {
  aoComecar: () => void;
};

const PASSOS = [
  "Veja o sinal da letra.",
  "Faça o mesmo sinal na câmera.",
  "Acertou, a próxima letra aparece sozinha.",
];

export default function Inicio({ aoComecar }: Props) {
  const mural = MODULOS[0].fases.flatMap((fase: Fase) =>
    fase.letras.map((letra) => ({ letra, faseId: fase.id })),
  );

  return (
    <>
      <header className="mx-auto flex max-w-6xl px-5 py-6 md:px-8">
        <p className="min-h-12 text-3xl font-extrabold tracking-tight">
          Sinaliga
        </p>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-16 px-5 pt-6 pb-16 md:px-8 md:pt-10">
        <section className="flex flex-col items-start gap-6 motion-safe:animate-subir">
          <h1 className="text-6xl font-extrabold tracking-tight md:text-8xl">
            Fale com as mãos
          </h1>
          <p className="max-w-2xl text-xl md:text-2xl">
            Aprenda Libras de graça: veja o sinal, repita na câmera e o site
            confere na hora.
          </p>
          <button
            onClick={aoComecar}
            className="min-h-14 bg-tinta px-10 text-xl font-bold text-white"
          >
            Começar
          </button>
        </section>

        <ul
          className="grid grid-cols-7 gap-2 md:grid-cols-13"
          aria-label="O alfabeto, de A a Z"
        >
          {mural.map(({ letra, faseId }, i) => (
            <li
              key={letra}
              style={{ animationDelay: `${120 + i * 25}ms` }}
              className={`${corDaFase(faseId)} flex aspect-square items-center justify-center text-2xl font-extrabold motion-safe:animate-subir md:text-4xl`}
            >
              {letra}
            </li>
          ))}
        </ul>

        <section className="flex flex-col gap-6">
          <h2 className="text-4xl font-extrabold tracking-tight md:text-5xl">
            Como funciona
          </h2>
          <ol className="grid gap-2 md:grid-cols-3">
            {PASSOS.map((passo, i) => (
              <li
                key={passo}
                className={`${corDaPosicao(i)} flex min-h-48 flex-col justify-between gap-6 p-6`}
              >
                <span className="text-6xl font-extrabold">{i + 1}</span>
                <span className="text-2xl font-bold">{passo}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </>
  );
}
