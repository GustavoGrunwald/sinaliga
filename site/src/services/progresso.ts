import { MODULOS } from "../data/modulos";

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
  const executadas = lerExecutadas();
  if (executadas.includes(id)) return "feita";

  const total = MODULOS.flatMap((modulo) => modulo.fases);
  const atual = total.find((fase) => !executadas.includes(fase.id));
  if (atual !== undefined && atual.id === id) return "atual";
  return "bloqueada";
}

const CHAVE_USUARIO = "sinaliga-usuario";

export function lerNomeUsuario(): string {
  return localStorage.getItem(CHAVE_USUARIO) ?? "";
}

export function salvarNomeUsuario(nome: string) {
  localStorage.setItem(CHAVE_USUARIO, nome);
}
