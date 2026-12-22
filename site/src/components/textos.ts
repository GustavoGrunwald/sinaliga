import type { Fase } from "../data/modulos";

export function legenda(fase: Fase) {
  if (fase.tipo === "nome") return "Com fotos";
  if (fase.tipo === "prova") return "Sem fotos";
  return `${fase.letras[0]} a ${fase.letras[fase.letras.length - 1]}`;
}
