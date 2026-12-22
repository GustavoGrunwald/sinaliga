import type { HandLandmarker } from "@mediapipe/tasks-vision";
import { useEffect, useRef, useState } from "react";
import { criarDetector, desenharMao, identificarMao } from "../services/mao";
import type { Pontos } from "../services/mao";
import { reconhecer, reconhecerMovimento } from "../services/servidor";

const LETRAS_MOVIMENTO = ["H", "J", "K", "X", "Z"];
const QUADROS = 30;
const QUADROS_CERTOS = 10;
const QUADROS_CERTOS_MOVIMENTO = 3;

type Props = {
  letras: string[];
  aoTerminar: () => void;
};

export default function Pratica({ letras, aoTerminar }: Props) {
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
        return;
        soltou = true;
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
    <main className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-8">
      <p className="text-xl tracking-widest">
        {letras.map((l, i) => (
          <span
            key={i}
            className={
              i === posicao
                ? "font-bold underline"
                : i < posicao
                  ? "text-gray-400"
                  : ""
            }
          >
            {l}
          </span>
        ))}
      </p>
      <h1 className="text-3xl font-bold">Faça a letra {letra}</h1>

      <img
        src={`/letras/${letra.toLowerCase()}.jpg`}
        alt={`Mão fazendo a letra ${letra} em Libras`}
        className="w-40 rounded-lg"
      />
      {temMovimento && <p>Essa letra tem movimento: faça o gesto completo.</p>}
      {repetida && <p>Letra repetida: solte a mão e faça de novo.</p>}

      {!detector && <p>Carregando o detector de mãos...</p>}

      <div className="relative w-full">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          width={640}
          height={480}
          className="block h-auto w-full -scale-x-100 rounded-lg"
        />
        <canvas
          ref={telaRef}
          width={640}
          height={480}
          className="absolute inset-0 h-full w-full -scale-x-100"
        />
      </div>

      <div className="w-full">
        <div className="h-3 overflow-hidden rounded-full border border-gray-300">
          <div
            className="h-full bg-green-600"
            style={{ width: `${porcentagem}%` }}
          />
        </div>
        <p className="mt-1 text-sm">Chance: {porcentagem}%</p>
      </div>
    </main>
  );
}
