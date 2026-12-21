from pathlib import Path
import sys
import time
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from palavras.preparar import preparar, calcular_lugar, ALTURA_MINIMA, PULSO_ESQUERDO, PULSO_DIREITO

import cv2 as cv
import joblib
import mediapipe
import numpy as np
from mediapipe.tasks.python import BaseOptions, vision

RAIZ = Path(__file__).resolve().parent.parent.parent
MODELO_CORPO = RAIZ / "models" / "holistic_landmarker.task"
ARQUIVO_MODELO = RAIZ / "models" / "palavras.joblib"
TECLA_ESC = 27
PONTOS_CORPO = 33
PONTOS_MAO = 21
COR = (0, 255, 255)
FONTE = cv.FONT_HERSHEY_SIMPLEX
QUADROS_PARADO = 8
MINIMO_QUADROS = 15
CONFIANCA_MINIMA = 0.3


def criar_detector():
    opcoes = vision.HolisticLandmarkerOptions(
        base_options=BaseOptions(model_asset_path=str(MODELO_CORPO)),
        running_mode=vision.RunningMode.VIDEO,
    )
    return vision.HolisticLandmarker.create_from_options(opcoes)

def detectar(detector, frame, tempo_ms):
    rgb = cv.cvtColor(frame, cv.COLOR_BGR2RGB)
    imagem = mediapipe.Image(image_format=mediapipe.ImageFormat.SRGB, data=rgb)
    return detector.detect_for_video(imagem, tempo_ms)

def para_array(pontos, quantidade, frame):
    if not pontos:
        return np.full((quantidade, 3), np.nan, dtype=np.float32)
    altura, largura = frame.shape[:2]
    return np.array([[p.x * largura, p.y * altura, p.z * largura] for p in pontos], dtype=np.float32)

def altura_da_mao(corpo):
    esquerda = calcular_lugar(corpo[None], PULSO_ESQUERDO)[0, 1]
    direita = calcular_lugar(corpo[None], PULSO_DIREITO)[0, 1]
    return min(esquerda, direita)

def reconhecer(modelo, corpo, esquerda, direita):
    if len(corpo) < MINIMO_QUADROS:
        return ""
    amostra = preparar(np.array(corpo), np.array(esquerda), np.array(direita))
    if amostra is None:
        return ""
    chances = modelo.predict_proba([amostra])[0]
    for i in chances.argsort()[::-1][:3]:
        print(f"{modelo.classes_[i]} {chances[i]:.0%}", end="   ")
    print()
    melhor = chances.argmax()
    if chances[melhor] < CONFIANCA_MINIMA:
        return "?"
    return f"{modelo.classes_[melhor]} {chances[melhor]:.0%}"

def main():
    modelo = joblib.load(ARQUIVO_MODELO)
    cam = cv.VideoCapture(0)
    if not cam.isOpened():
        raise SystemExit("Não consegui abrir a webcam")

    corpo, esquerda, direita = [], [], []
    parado = 0
    resposta = ""
    altura = None
    inicio = time.monotonic()
    try:
        with criar_detector() as detector:
            while True:
                ok, frame = cam.read()
                if not ok:
                    raise SystemExit("Erro na webcam")
                tempo_ms = int((time.monotonic() - inicio) * 1000)
                resultado = detectar(detector, frame, tempo_ms)

                if resultado.pose_landmarks:
                    pontos_corpo = para_array(resultado.pose_landmarks, PONTOS_CORPO, frame)
                    altura = altura_da_mao(pontos_corpo)
                    levantada = altura < ALTURA_MINIMA
                    if levantada or corpo:
                        corpo.append(pontos_corpo)
                        esquerda.append(para_array(resultado.left_hand_landmarks, PONTOS_MAO, frame))
                        direita.append(para_array(resultado.right_hand_landmarks, PONTOS_MAO, frame))
                        parado = 0 if levantada else parado + 1
                    if parado >= QUADROS_PARADO:
                        resposta = reconhecer(modelo, corpo, esquerda, direita)
                        corpo, esquerda, direita = [], [], []
                        parado = 0

                tela = cv.flip(frame, 1)
                if corpo:
                    cv.circle(tela, (30, 30), 12, (0, 0, 255), -1)
                cv.putText(tela, resposta, (30, tela.shape[0] - 30), FONTE, 1.5, COR, 3)                
                if altura is not None:
                    cv.putText(tela, f"altura {altura:.1f}", (55, 40), FONTE, 0.8, COR, 2)
                cv.imshow("Palavras em Libras", tela)
                if cv.waitKey(1) & 0xFF == TECLA_ESC:
                    break
    finally:
        cam.release()
        cv.destroyAllWindows()

    
    
if __name__ == "__main__":
    main()
