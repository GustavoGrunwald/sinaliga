from pathlib import Path
import csv
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from features import normalizar
import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import LeaveOneGroupOut, cross_val_predict

RAIZ = Path(__file__).resolve().parent.parent.parent
PASTA_LETRAS = RAIZ / "data" / "letras"
ARQUIVO_MODELO = RAIZ / "models" / "letras.joblib"
LETRAS_ESTATICAS = set("ABCDEFGILMNOPQRSTUVWY")

def ler_csv(arquivo):
    with arquivo.open(newline="") as f:
        leitor = csv.reader(f)
        next(leitor)
        return [(linha[0].upper(), linha[1:]) for linha in leitor if linha]

def ler_pasta(pasta):
    exemplos = []
    for arquivo in sorted(pasta.glob("*.csv")):
        with arquivo.open(newline="") as f:
            exemplos += [(arquivo.stem, linha) for linha in csv.reader(f) if linha]
    return exemplos

def espelhar(vetor):
    return (vetor.reshape(21, 3) * [-1, 1, 1]).flatten()

def carregar_dados():
    bases = {
        "gabiru": ler_csv(PASTA_LETRAS / "gabiru" / "dataset_libras.csv"),
        "librasign": ler_pasta(PASTA_LETRAS / "librasign" / "landmarks"),
        "minhas": ler_csv(PASTA_LETRAS / "minhas.csv"),
    }
    
    X, y, origens = [], [], []
    for nome, exemplos in bases.items():
        print(f"{nome}: {len(exemplos)} exemplos")
        for letra, numeros in exemplos:
            if letra not in LETRAS_ESTATICAS:
                continue
            vetor = normalizar([float(n) for n in numeros])
            for versao in (vetor, espelhar(vetor)):
                X.append(versao)
                y.append(letra)
                origens.append(nome)
    return np.array(X), np.array(y), np.array(origens)

def avaliar(modelo, X, y, origens):
    previsto = cross_val_predict(modelo, X, y, groups=origens, cv=LeaveOneGroupOut())
    for origem in np.unique(origens):
        teste = origens == origem
        print(f"\nteste em {origem}: {(previsto[teste] == y[teste]).mean():.1%}")
        for letra in np.unique(y[teste]):
            desta = teste & (y == letra)
            acerto = (previsto[desta] == letra).mean()
            if acerto < 0.7:
                respostas, vezes = np.unique(previsto[desta], return_counts=True)
                print(f"  {letra}: {acerto:.0%}, mais respondido: {respostas[vezes.argmax()]}")


def main():
    X, y, origens = carregar_dados()
    print(X.shape, f"{len(set(y))} letras")
    modelo = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=1)
    avaliar(modelo, X, y, origens)
    modelo.fit(X, y)
    joblib.dump(modelo, ARQUIVO_MODELO, compress=3)
    print(f"\nModelo salvo em {ARQUIVO_MODELO}")
    
    


if __name__ == "__main__":
    main()
