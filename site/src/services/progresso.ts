import { MODULOS } from "../data/modulos";
import type { Fase, Modulo } from "../data/modulos";

const CHAVE = "sinaliga-progresso";

export function lerExecutadas(): string[] {
  const texto = localStorage.getItem(CHAVE);
  if (texto === null) return [];
  return JSON.parse(texto);
}

export function marcarExecutada(id: string) {
  const executadas = lerExecutadas();
  if (executadas.includes(id)) return;
  localStorage.setItem(CHAVE, JSON.stringify([...executadas, id]));
}

export type Estado = "feita" | "atual" | "bloqueada";

export function definirEstado(id: string): Estado {
  if (lerExecutadas().includes(id)) return "feita";
  if (faseAtual()?.id === id) return "atual";
  return "bloqueada";
}

const CHAVE_USUARIO = "sinaliga-usuario";

export function lerNomeUsuario(): string {
  return localStorage.getItem(CHAVE_USUARIO) ?? "";
}

export function salvarNomeUsuario(nome: string) {
  localStorage.setItem(CHAVE_USUARIO, nome);
}

export function faseAtual(): Fase | undefined {
  const executadas = lerExecutadas();
  const total = MODULOS.flatMap((modulo) => modulo.fases);
  return total.find((fase) => !executadas.includes(fase.id));
}

export function moduloAtual(): Modulo {
  const atual = faseAtual();
  const modulo = MODULOS.find((modulo) =>
    modulo.fases.some((fase) => fase.id === atual?.id),
  );
  return modulo ?? MODULOS[0];
}
