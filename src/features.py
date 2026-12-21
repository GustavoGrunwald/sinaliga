"""Transforma os 21 pontos da mão em um vetor de características normalizado.

Usado tanto no treino quanto no reconhecimento, para garantir que os dois
tratem os pontos exatamente do mesmo jeito.
"""
import numpy as np


def normalizar(pontos):
    """
    pontos: array (21, 3) com x, y, z crus do MediaPipe.
    Retorna um vetor (63,) independente da posição e do tamanho da mão:
      1) tudo fica relativo ao pulso (ponto 0)
      2) divide pela maior distância até o pulso (mão perto ou longe da câmera)
    """
    pontos = np.asarray(pontos, dtype=np.float32).reshape(21, 3)
    relativos = pontos - pontos[0]
    escala = np.linalg.norm(relativos[:, :2], axis=1).max()
    if escala > 0:
        relativos /= escala
    return relativos.flatten()

def normalizar_sequencia(sequencia, quadros=30):
    sequencia = np.asarray(sequencia, dtype=np.float32).reshape(quadros, 21, 3)
    
    formatos = np.array([normalizar(quadro) for quadro in sequencia] )
    pulsos = sequencia[:, 0, :2]
    trajetoria = pulsos - pulsos[0]
    
    primeiro = sequencia[0]
    tamanho_mao = np.linalg.norm(primeiro[:, :2] - primeiro[0, :2], axis=1).max()
    if tamanho_mao > 0:
        trajetoria /= tamanho_mao
    
    return np.concatenate([formatos.flatten(), trajetoria.flatten()])

def reamostrar(sequencia, quadros=30):
    """
    Recebe uma gravação de qualquer duração e devolve sempre (quadros, 21, 3),
    escolhendo quadros espalhados por igual do começo ao fim.
    """
    sequencia = np.asarray(sequencia, dtype=np.float32).reshape(-1, 21, 3)
    posicoes = np.linspace(0, len(sequencia) - 1, quadros).round().astype(int)
    return sequencia[posicoes]

def landmarks_para_array(landmarks):
    """Converte os landmarks do MediaPipe em array (21, 3)."""
    return np.array([[p.x, p.y, p.z] for p in landmarks], dtype=np.float32)
