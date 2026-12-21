import numpy as np
from features import normalizar

QUADROS = 30
NARIZ = 0
OMBRO_ESQUERDO, OMBRO_DIREITO = 11, 12
PULSO_ESQUERDO, PULSO_DIREITO = 15, 16
ALTURA_MINIMA = 1.8
MINIMO_VISTO = 0.2


def calcular_lugar(corpo, pulso):
    ombros = corpo[:, OMBRO_ESQUERDO, :2] - corpo[:, OMBRO_DIREITO, :2]
    largura = np.median(np.linalg.norm(ombros, axis=1))
    return (corpo[:, pulso, :2] - corpo[:, NARIZ, :2]) / largura

def achar_sinal(lugar_esquerda, lugar_direita):
    mais_alta = np.minimum(lugar_esquerda[:, 1], lugar_direita[:, 1])
    levantada = np.flatnonzero(mais_alta < ALTURA_MINIMA)
    if len(levantada) == 0:
        return None
    return levantada[0], levantada[-1] + 1

def preencher_buracos(mao):
    vista = ~np.isnan(mao[:, 0, 0])
    if vista.mean() < MINIMO_VISTO:
        return np.zeros_like(mao)
    quadros = np.arange(len(mao))
    cheia = mao.copy()
    for ponto in range(21):
        for eixo in range(3):
            cheia[:, ponto, eixo] = np.interp(quadros, quadros[vista], mao[vista, ponto, eixo])
    return cheia

def preparar(corpo, esquerda, direita):
    lugar_esquerda = calcular_lugar(corpo, PULSO_ESQUERDO)
    lugar_direita = calcular_lugar(corpo, PULSO_DIREITO)
    trecho = achar_sinal(lugar_esquerda, lugar_direita)
    if trecho is None:
        return None
    inicio, fim = trecho
    escolhidos = np.linspace(0, fim - inicio - 1, QUADROS).round().astype(int)

    partes = []
    for mao, lugar in [(esquerda, lugar_esquerda), (direita, lugar_direita)]:
        mao = preencher_buracos(mao[inicio:fim])[escolhidos]
        formato = np.array([normalizar(quadro) for quadro in mao])
        partes.append(formato.flatten())
        partes.append(lugar[inicio:fim][escolhidos].flatten())
    return np.concatenate(partes)

def espelhar(corpo, esquerda, direita):
    corpo = corpo.copy()
    corpo[:, [OMBRO_ESQUERDO, OMBRO_DIREITO, PULSO_ESQUERDO, PULSO_DIREITO]] = \
        corpo[:, [OMBRO_DIREITO, OMBRO_ESQUERDO, PULSO_DIREITO, PULSO_ESQUERDO]]
    vira = np.array([-1, 1, 1], dtype=np.float32)
    return corpo * vira, direita * vira, esquerda * vira