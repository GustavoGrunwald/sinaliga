export type Tela = "inicio" | "painel" | "trilha";

type Props = {
  tela: Tela;
  aoTrocar: (tela: Tela) => void;
};

const ABA =
  "min-h-12 px-4 text-xl font-bold hover:bg-neutro aria-[current=page]:bg-tinta aria-[current=page]:text-white";

export default function Navegacao({ tela, aoTrocar }: Props) {
  return (
    <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-5 py-6 md:px-8">
      <button
        onClick={() => aoTrocar("painel")}
        className="mr-auto min-h-12 text-3xl font-extrabold tracking-tight"
      >
        Sinaliga
      </button>
      <button
        onClick={() => aoTrocar("painel")}
        aria-current={tela === "painel" ? "page" : undefined}
        className={ABA}
      >
        Painel
      </button>
      <button
        onClick={() => aoTrocar("trilha")}
        aria-current={tela === "trilha" ? "page" : undefined}
        className={ABA}
      >
        Trilha
      </button>
    </nav>
  );
}
