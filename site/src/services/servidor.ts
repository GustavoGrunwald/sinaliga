import type { Pontos } from "./mao";

const ENDERECO = "http://127.0.0.1:8000";

export type Response = { acertou: boolean; probabilidade: number };

export async function reconhecer(
  letra: string,
  pontos: Pontos,
): Promise<Response> {
  const res = await fetch(`${ENDERECO}/reconhecer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ letra, pontos }),
  });
  return res.json();
}

export async function reconhecerMovimento(
  letra: string,
  quadros: Pontos[],
): Promise<Response> {
  const res = await fetch(`${ENDERECO}/reconhecer_movimento`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ letra, quadros }),
  });
  return res.json();
}
