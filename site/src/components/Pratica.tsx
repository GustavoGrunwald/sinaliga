import type { HandLandmarker } from "@mediapipe/tasks-vision";
import { useEffect, useRef, useState } from "react";
import { Check } from "./Icones";
import { criarDetector, desenharMao, identificarMao } from "../services/mao";
import type { Pontos } from "../services/mao";
import { reconhecer, reconhecerMovimento } from "../services/servidor";

const LETRAS_MOVIMENTO = ["H", "J", "K", "X", "Z"];
const QUADROS = 30;
const QUADROS_CERTOS = 10;
const QUADROS_CERTOS_MOVIMENTO = 3;

type Props = {
  letras: string[];
  mostrarFoto: boolean;
  cor: string;
  aoTerminar: () => void;
};

export default function Pratica({
  letras,
  mostrarFoto,
  cor,
  aoTerminar,
}: Props) {
  const [posicao, setPosicao] = useState(0);
  const letra = letras[posicao];
  const terminou = posicao === letras.length;
  const temMovimento = LETRAS_MOVIMENTO.includes(letra);
  const repetida = posicao > 0 && letras[posicao - 1] === letra;

  const videoRef = useRef<HTMLVideoElement>(null);
  const telaRef = useRef<HTMLCanvasElement>(null);
  const [detector, setDetector] = useState<HandLandmarker | null>(null);

  const [proba, setProba] = useState(0);

  useEffect(() => {
    if (terminou) aoTerminar();
  }, [terminou, aoTerminar]);

  useEffect(() => {
    if (terminou) return;
    let camera: MediaStream | null = null;
    let cancelado = false;
    navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
      if (cancelado) {
        stream.getTracks().forEach((faixa) => faixa.stop());
        return;
      }
      camera = stream;
      videoRef.current!.srcObject = stream;
    });
    return () => {
      cancelado = true;
      camera?.getTracks().forEach((faixa) => faixa.stop());
    };
  }, [terminou]);

  useEffect(() => {
    let cancelado = false;
    criarDetector().then((tela) => {
      if (cancelado) tela.close();
      else setDetector(tela);
    });
    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!detector || terminou || !video) return;
    const movimento = LETRAS_MOVIMENTO.includes(letra);
    const minimo = movimento ? QUADROS_CERTOS_MOVIMENTO : QUADROS_CERTOS;
    let quadro = 0;
    let certos = 0;
    let esperando = false;
    let ativo = true;
    let quadros: Pontos[] = [];
    let soltou = !repetida;

    function passo() {
      quadro = video!.requestVideoFrameCallback(passo);
      const pontos = identificarMao(detector!, video!);
      desenharMao(telaRef.current!, pontos);
      if (!pontos) {
        certos = 0;
        quadros = [];
        setProba(0);
        soltou = true;
        return;
      }
      quadros = [...quadros, pontos].slice(-QUADROS);
      if (esperando) return;
      if (movimento && quadros.length < QUADROS) return;

      esperando = true;
      const req = movimento
        ? reconhecerMovimento(letra, quadros)
        : reconhecer(letra, pontos);
      req
        .then((res) => {
          if (!ativo) return;
          setProba(res.probabilidade);
          if (!soltou) {
            if (!res.acertou) soltou = true;
            return;
          }
          certos = res.acertou ? certos + 1 : 0;
          if (certos === minimo) setPosicao((p) => p + 1);
        })
        .catch(() => console.error("Erro na conexão com o servidor"))
        .finally(() => {
          esperando = false;
        });
    }

    quadro = video.requestVideoFrameCallback(passo);
    return () => {
      ativo = false;
      video.cancelVideoFrameCallback(quadro);
    };
  }, [detector, letra, terminou, posicao, repetida]);
  if (terminou) return null;
  const porcentagem = Math.round(proba * 100);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-5 pb-12 md:px-8">
      <div className="grid gap-2 md:grid-cols-2">
        <section
          className={`${cor} flex flex-col gap-4 p-6 motion-safe:animate-subir md:p-8`}
        >
          <h1 className="text-2xl font-bold md:text-3xl">
            Faça a letra {letra}
          </h1>
          <div className="flex flex-1 items-center justify-center gap-6 md:gap-10">
            <span
              key={letra}
              aria-hidden="true"
              className="text-[120px] leading-none font-extrabold motion-safe:animate-aparecer md:text-[200px]"
            >
              {letra}
            </span>
            {mostrarFoto && (
              <img
                key={`foto-${letra}`}
                src={`/letras/${letra.toLowerCase()}.jpg`}
                alt={`Mão fazendo a letra ${letra} em Libras`}
                className="aspect-square w-36 object-cover motion-safe:animate-aparecer md:w-56"
              />
            )}
          </div>
          {temMovimento && (
            <p className="text-xl">Essa letra tem movimento: faça o gesto completo.</p>
          )}
          {repetida && (
            <p className="text-xl">Letra repetida: tire a mão da câmera e faça de novo.</p>
          )}
        </section>

        <section className="flex flex-col gap-2 motion-safe:animate-subir [animation-delay:80ms]">
          <div className="relative bg-neutro">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              width={640}
              height={480}
              className="block h-auto w-full -scale-x-100"
            />
            <canvas
              ref={telaRef}
              width={640}
              height={480}
              className="absolute inset-0 h-full w-full -scale-x-100"
            />
            {!detector && (
              <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-xl font-bold text-apagado">
                Carregando o detector de mãos…
              </p>
            )}
          </div>
          <div className="flex flex-1 flex-col justify-center gap-3 bg-neutro p-5">
            <p id="rotulo-barra" className="text-xl font-bold">
              Segure o sinal até a barra encher
            </p>
            <div
              role="progressbar"
              aria-labelledby="rotulo-barra"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={porcentagem}
              className="h-5 bg-white"
            >
              <div
                className="h-full bg-tinta transition-[width] duration-300 motion-reduce:transition-none"
                style={{ width: `${porcentagem}%` }}
              />
            </div>
          </div>
        </section>
      </div>

      <ol className="flex flex-wrap justify-center gap-2">
        {letras.map((l, i) => {
          const feita = i < posicao;
          const atual = i === posicao;
          const estilo = feita
            ? cor
            : atual
              ? `${cor} rounded-full ring-4 ring-tinta ring-offset-2 ring-offset-fundo`
              : "bg-neutro text-apagado";
          return (
            <li
              key={i}
              className={`relative flex size-16 items-center justify-center text-3xl font-extrabold ${estilo}`}
            >
              {l}
              {feita && (
                <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-tinta text-white motion-safe:animate-aparecer">
                  <Check className="size-4" />
                </span>
              )}
              <span className="sr-only">
                {feita ? ", feita" : atual ? ", agora" : ", falta"}
              </span>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
