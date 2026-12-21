import joblib
from pathlib import Path
import cv2 as cv
import time
from mediapipe.tasks.python import BaseOptions, vision
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from features import normalizar, landmarks_para_array
import mediapipe

RAIZ = Path(__file__).resolve().parent.parent.parent
MODELO_MAO = RAIZ / "models" / "hand_landmarker.task"
ARQUIVO_MODELO = RAIZ / "models" / "letras.joblib"
AULA = "AEIOU"
CHANCE_MINIMA = 0.3
QUADROS_CERTOS = 10
TECLA_ESC = 27
FONTE = cv.FONT_HERSHEY_SIMPLEX
AMARELO = (0, 255, 255)
VERDE = (0, 255, 0)


def criar_detector():
    opcoes = vision.HandLandmarkerOptions(
        base_options=BaseOptions(model_asset_path=str(MODELO_MAO)),
        running_mode=vision.RunningMode.VIDEO,
        num_hands=1,
    )
    return vision.HandLandmarker.create_from_options(opcoes)

def achar_mao(detector, frame, tempo_ms):
    rgb = cv.cvtColor(frame, cv.COLOR_BGR2RGB)
    imagem = mediapipe.Image(image_format=mediapipe.ImageFormat.SRGB, data=rgb)
    resultado = detector.detect_for_video(imagem, tempo_ms)
    if not resultado.hand_landmarks:
        return None
    return landmarks_para_array(resultado.hand_landmarks[0])

def chance_letra(modelo, pontos, letra):
    chances = modelo.predict_proba([normalizar(pontos)])[0]
    return chances[list(modelo.classes_).index(letra)]
    

def desenhar_mao(tela, pontos):
    altura, largura = tela.shape[:2]
    for x, y, _ in pontos:
        cv.circle(tela, (int(x * largura), int(y * altura)), 4, VERDE, -1)

def main():
    modelo = joblib.load(ARQUIVO_MODELO)
    modelo.n_jobs = 1
    cam = cv.VideoCapture(0)
    if not cam.isOpened():
        raise SystemExit("Não consegui abrir a webcam")

    posicao = 0
    certos = 0
    inicio = time.monotonic()
    try:
        with criar_detector() as detector:
            while posicao < len(AULA):
                ok, frame = cam.read()
                if not ok:
                    raise SystemExit("Erro na webcam")
                tela = cv.flip(frame, 1)
                tempo_ms = int((time.monotonic() - inicio) * 1000)
                pontos = achar_mao(detector, tela, tempo_ms)
                letra = AULA[posicao]
                chance = 0
                if pontos is not None:
                    chance = chance_letra(modelo, pontos, letra)
                    desenhar_mao(tela, pontos)
                    
                certos = certos + 1 if chance >= CHANCE_MINIMA else 0
                if certos == QUADROS_CERTOS:
                    print(f"Acertou o {letra}!")
                    posicao += 1
                    certos = 0
                    
                cv.putText(tela, f"Faca a letra {letra}", (20, 50), FONTE, 1.3, AMARELO, 3)
                cv.putText(tela, f"{chance:.0%}", (20, 100), FONTE, 1, AMARELO, 2)

                cv.imshow("Aula de Libras", tela)
                if cv.waitKey(1) & 0xFF == TECLA_ESC:
                    break
            if posicao == len(AULA):
                print("Aula terminada!")
    finally:
        cam.release()
        cv.destroyAllWindows()


if __name__ == "__main__":
    main()     
    
if __name__ == "__main__":
    main()