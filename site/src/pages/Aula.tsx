import type { HandLandmarker } from "@mediapipe/tasks-vision";
import { useEffect, useRef, useState } from "react";
import { criarDetector, desenharMao, identificarMao } from "../services/mao";
import { reconhecer } from "../services/servidor";

const LETRAS = ["A", "E", "I", "O", "U"];
const QUADROS_CERTOS = 10;

export default function Aula() {
  const [posicao, setPosicao] = useState(0);
  const terminou = posicao === LETRAS.length;
  const letra = LETRAS[posicao];

  const videoRef = useRef<HTMLVideoElement>(null);
  const telaRef = useRef<HTMLCanvasElement>(null);
  const [detector, setDetector] = useState<HandLandmarker | null>(null);

  const [proba, setProba] = useState(0);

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
    if (!detector || terminou) return;
    let quadro = 0;
    let certos = 0;
    let esperando = false;
    let ativo = true;

    function passo() {
      quadro = requestAnimationFrame(passo);
      const video = videoRef.current;
      if (!video || video.readyState < 2 || esperando) return;
      const pontos = identificarMao(detector!, video);
      desenharMao(telaRef.current!, pontos);
      if (!pontos) {
        certos = 0;
        setProba(0);
        return;
      }
      esperando = true;
      reconhecer(letra, pontos)
        .then((res) => {
          if (!ativo) return;
          setProba(res.probabilidade);
          certos = res.acertou ? certos + 1 : 0;
          if (certos === QUADROS_CERTOS) setPosicao((p) => p + 1);
        })
        .catch(() => console.error("Erro na conexão com o servidor"))
        .finally(() => {
          esperando = false;
        });
    }

    quadro = requestAnimationFrame(passo);
    return () => {
      ativo = false;
      cancelAnimationFrame(quadro);
    };
  }, [detector, letra, terminou]);

  if (terminou) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <h1 className="text-3xl font-bold">Parabéns!</h1>
      </main>
    );
  }

  const porcentagem = Math.round(proba * 100);

  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-8">
      <h1 className="text-3xl font-bold">Faça a letra {letra}</h1>

      <img
        src={`/letras/${letra.toLowerCase()}.jpg`}
        alt={`Mão fazendo a letra ${letra} em Libras`}
        className="w-40 rounded-lg"
      />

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
