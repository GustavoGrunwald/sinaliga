import { MODULOS } from "../data/modulos";

const CORES = [
  "bg-coral",
  "bg-amarelo",
  "bg-azul",
  "bg-lilas",
  "bg-verde",
  "bg-rosa",
];

export function corDaPosicao(posicao: number) {
  return CORES[posicao % CORES.length];
}

export function corDaFase(id: string) {
  for (const modulo of MODULOS) {
    const indice = modulo.fases.findIndex((fase) => fase.id === id);
    if (indice !== -1) return CORES[indice % CORES.length];
  }
  return "bg-neutro";
}
