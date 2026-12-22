from pathlib import Path
from collections import Counter
import csv
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from features import normalizar_sequencia
import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_predict, GroupKFold

RAIZ = Path(__file__).resolve().parent.parent.parent
PASTA_LETRAS = RAIZ / "data" / "letras"
ARQUIVO_MODELO = RAIZ / "models" / "movimento.joblib"
QUADROS = 30
PARTES = 5
NADA = "_"

def ler_csv(arquivo):
    with arquivo.open(newline="") as f:
        leitor = csv.reader(f)
        next(leitor)
        return [(linha[0].upper(), np.array(linha[1:], dtype=np.float32)) for linha in leitor if linha]
    
def espelhar(sequencia):
    espelhada = sequencia.copy()
    espelhada[..., 0] = 1 - espelhada[..., 0]
    return espelhada

def parado(quadro):
    return np.repeat(quadro[None], QUADROS, axis=0)  

def carregar_dados():
    movimentos = ler_csv(PASTA_LETRAS / "movimento.csv")
    paradas = ler_csv(PASTA_LETRAS / "minhas.csv")[::20]
    print(f"{len(movimentos)} movimentos, {len(paradas)} mãos paradas")

    X, y, partes = [], [], []

    def guradar(sequencia, letra, parte):
        X.append(normalizar_sequencia(sequencia))
        y.append(letra)
        partes.append(parte)

    total = Counter(letra for letra, _ in movimentos)
    vistas = Counter()
    for letra, numeros in movimentos:
        sequencia = numeros.reshape(QUADROS, 21, 3)
        parte = vistas[letra] * PARTES // total[letra]
        vistas[letra] += 1
        guradar(sequencia, letra, parte)
        guradar(espelhar(sequencia), letra, parte)
        guradar(parado(sequencia[0]), NADA, parte)
        guradar(parado(sequencia[-1]), NADA, parte)

    for i, (_, numeros) in enumerate(paradas):
        guradar(parado(numeros.reshape(21, 3)), NADA, i * PARTES // len(paradas))

    return np.array(X), np.array(y), np.array(partes)

def avaliar(modelo, X, y, partes):
    previsto = cross_val_predict(modelo, X, y, groups=partes, cv=GroupKFold(PARTES))
    for letra in np.unique(y):
        desta = y == letra
        respostas, vezes = np.unique(previsto[desta], return_counts=True)
        print(f"  {letra}: {(previsto[desta] == letra).mean():.0%}  "
              + "  ".join(f"{r}={v}" for r, v in zip(respostas, vezes) if r != letra))
    print(f"Acerto geral: {(previsto == y).mean():.1%}")
    
def main():
    X, y, partes = carregar_dados()
    print(X.shape, np.unique(y, return_counts=True))
    modelo = RandomForestClassifier(n_estimators=300, random_state=42, n_jobs=-1)
    avaliar(modelo, X, y, partes)
    modelo.fit(X, y)
    joblib.dump(modelo, ARQUIVO_MODELO, compress=3)
    print(f"Modelo salvo em {ARQUIVO_MODELO}")


if __name__ == "__main__":
    main()