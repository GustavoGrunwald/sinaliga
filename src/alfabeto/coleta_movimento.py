from pathlib import Path
from collections import Counter
import csv
import sys
import time
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from alfabeto.reconhecer import criar_detector, achar_mao, desenhar_mao
import cv2 as cv
import numpy as np

RAIZ = Path(__file__).resolve().parent.parent.parent
ARQUIVO = RAIZ / "data" / "letras" / "movimento.csv"
QUADROS = 30
TECLAS = {"h": "H", "j": "J", "k": "K", "x": "X", "z": "Z", "n": "_"}
TECLA_ESC = 27
TECLA_ESPACO = 32
FONTE = cv.FONT_HERSHEY_SIMPLEX
BRANCO = (255, 255, 255)
VERMELHO = (0, 0, 255)

def contar_gravacoes():
    with ARQUIVO.open(newline="") as f:
        leitor = csv.reader(f)
        next(leitor)
        return Counter(linha[0].upper() for linha in leitor if linha)
    
def desenhar_painel(tela, letra, gravando, contagem):
    cor = VERMELHO if gravando else BRANCO
    texto = f"Letra: {letra}" + ("  GRAVANDO" if gravando else "")
    cv.putText(tela, texto, (20, 40), FONTE, 1, cor, 2)
    resumo = "  ".join(f"{l}: {contagem[l]}" for l in TECLAS.values())
    cv.putText(tela, resumo, (20, tela.shape[0] - 20), FONTE, 0.7, BRANCO, 2)
    
def salvar(letra, sequencia):
    numeros = np.array(sequencia).flatten()
    with ARQUIVO.open("a", newline="") as f:
        csv.writer(f).writerow([letra] + numeros.tolist())
        
def main():
    contagem = contar_gravacoes()
    cam = cv.VideoCapture(0)
    if not cam.isOpened():
        raise SystemExit("Não consegui abrir a webcam")

    letra = "H"
    gravando = False
    sequencia = []
    inicio = time.monotonic()
    try:
        with criar_detector() as detector:
            while True:
                ok, frame = cam.read()
                if not ok:
                    raise SystemExit("Erro na webcam")
                tela = cv.flip(frame, 1)
                tempo_ms = int((time.monotonic() - inicio) * 1000)
                pontos = achar_mao(detector, tela, tempo_ms)

                if pontos is not None:
                    desenhar_mao(tela, pontos)
                    if gravando:
                        sequencia.append(pontos)
                        if len(sequencia) == QUADROS:
                            salvar(letra, sequencia)
                            contagem[letra] += 1
                            print(f"{letra} salvo ({contagem[letra]})")
                            gravando = False
                elif gravando:
                    print("A mão sumiu, gravação cancelada")
                    gravando = False

                desenhar_painel(tela, letra, gravando, contagem)
                cv.imshow("Coleta de movimento", tela)
                tecla = cv.waitKey(1) & 0xFF
                if tecla == TECLA_ESC:
                    break
                if tecla == TECLA_ESPACO and not gravando:
                    gravando = True
                    sequencia = []
                elif chr(tecla) in TECLAS and not gravando:
                    letra = TECLAS[chr(tecla)]
    finally:
        cam.release()
        cv.destroyAllWindows()


if __name__ == "__main__":
    main()