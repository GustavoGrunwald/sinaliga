from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from palavras.preparar import preparar, espelhar
import numpy as np
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import LeaveOneGroupOut, cross_val_predict

RAIZ = Path(__file__).resolve().parent.parent.parent
PASTA_PONTOS = RAIZ / "data" / "minds_pontos"
ARQUIVO_MODELO = RAIZ / "models" / "palavras.joblib"

def carregar_dados():
    X, y, pessoas, repeticoes = [], [], [], []
    for arquivo in sorted(PASTA_PONTOS.glob("*.npz")):
        with np.load(arquivo) as dados:
            pontos = dados["corpo"], dados["esquerda"], dados["direita"]
            palavra, pessoa = str(dados["palavra"]), int(dados["pessoa"])
        for versao in (pontos, espelhar(*pontos)):
            amostra = preparar(*versao)
            if amostra is None:
                print(f"Nenhuma mão levantada, pulei: {arquivo.name}")
                continue
            X.append(amostra)
            y.append(palavra)
            pessoas.append(pessoa)
            repeticoes.append(int(arquivo.stem.split("-")[-1]))
    return np.array(X), np.array(y), np.array(pessoas), np.array(repeticoes)


def avaliar(modelo, X, y, grupos, nome):
    previsto = cross_val_predict(modelo, X, y, groups=grupos, cv=LeaveOneGroupOut())
    for grupo in np.unique(grupos):
        teste = grupos == grupo
        acertos = previsto[teste] == y[teste]
        print(f"  {nome} {grupo}: {acertos.sum()} de {len(acertos)} ({acertos.mean():.0%})")
    print(f"Acurácia geral: {(previsto == y).mean():.1%}")
    for real, errado in zip(y[previsto != y], previsto[previsto != y]):
        print(f"  era {real}, respondeu {errado}")

def main():
    X, y, pessoas, repeticoes = carregar_dados()
    print(X.shape, f"{len(set(y))} palavras", f"{len(set(pessoas))} pessoa(s)")

    modelo = RandomForestClassifier(n_estimators=300, random_state=42, n_jobs=-1)
    if len(set(pessoas)) > 1:
        avaliar(modelo, X, y, pessoas, "pessoa")
    else:
        avaliar(modelo, X, y, repeticoes, "repetição")

    modelo.fit(X, y)
    joblib.dump(modelo, ARQUIVO_MODELO)
    print(f"Modelo salvo em {ARQUIVO_MODELO}")


if __name__ == "__main__":
    main()