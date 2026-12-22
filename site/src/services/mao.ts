import { HandLandmarker } from "@mediapipe/tasks-vision";

export type Pontos = [number, number, number][];

export function criarDetector() {
  return HandLandmarker.createFromOptions({
    baseOptions: { modelAssetPath: "/modelos/hand_landmarker.task" },
    runningMode: "VIDEO",
    numHands: 1,
  });
}

export function identificarMao(
  detector: HandLandmarker,
  video: HTMLVideoElement,
): Pontos | null {
  const resultado = detector.detectForVideo(video, performance.now());
  if (resultado.landmarks.length === 0) return null;
  return resultado.landmarks[0].map((p) => [p.x, p.y, p.z]);
}

export function desenharMao(tela: HTMLCanvasElement, pontos: Pontos | null) {
  const pincel = tela.getContext("2d")!;
  pincel.clearRect(0, 0, tela.width, tela.height);
  if (!pontos) return;
  pincel.fillStyle = "lime";
  for (const [x, y] of pontos) {
    pincel.beginPath();
    pincel.arc(x * tela.width, y * tela.height, 5, 0, 2 * Math.PI);
    pincel.fill();
  }
}
