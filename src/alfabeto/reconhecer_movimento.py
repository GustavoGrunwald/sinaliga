from pathlib import Path
from collections import deque
import sys
import time
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from features import normalizar_sequencia
from alfabeto.reconhecer import criar_detector, achar_mao, desenhar_mao
import cv2 as cv
import joblib
import numpy as np

RAIZ = Path(__file__).resolve().parent.parent.parent
ARQUIVO_MODELO = RAIZ / "models" / "movimento.joblib"
AULA = "HJKXZ"
QUADROS = 30
CHANCE_MINIMA = 0.5
QUADROS_CERTOS = 5
TECLA_ESC = 27
FONTE = cv.FONT_HERSHEY_SIMPLEX
AMARELO = (0, 255, 255)

def chance_movimento(modelo, quadros, letra):
    sequencia = normalizar_sequencia(np.array(quadros))
    chances = modelo.predict_proba([sequencia])[0]
    return chances[list(modelo.classes_).index(letra)]

def main():
    modelo = joblib.load(ARQUIVO_MODELO)
    modelo.n_jobs = 1
    cam = cv.VideoCapture(0)
    if not cam.isOpened():
        raise SystemExit("Não consegui abrir a webcam")

    quadros = deque(maxlen=QUADROS)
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
                if pontos is None:
                    quadros.clear()
                else:
                    quadros.append(pontos)
                    desenhar_mao(tela, pontos)
                    if len(quadros) == QUADROS:
                        chance = chance_movimento(modelo, quadros, letra)
                        

                cv.putText(tela, f"Faca a letra {letra}", (20, 50), FONTE, 1.3, AMARELO, 3)
                cv.putText(tela, f"quadros {len(quadros)}/{QUADROS}", (20, 140), FONTE, 0.7, AMARELO, 2)
                cv.putText(tela, f"{chance:.0%}", (20, 100), FONTE, 1, AMARELO, 2)
                cv.imshow("Aula de Libras", tela)
                if cv.waitKey(1) & 0xFF == TECLA_ESC:
                    break
                certos = certos + 1 if chance >= CHANCE_MINIMA else 0
                if certos == QUADROS_CERTOS:
                    print(f"Acertou o {letra}!")
                    posicao += 1
                    certos = 0
                    quadros.clear()
            if posicao == len(AULA):
                print("Aula terminada!")

    finally:
        cam.release()
        cv.destroyAllWindows()


if __name__ == "__main__":
    main()