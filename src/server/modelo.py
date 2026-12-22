from pathlib import Path
import joblib
from features import normalizar

RAIZ = Path(__file__).resolve().parent.parent.parent
ARQUIVO_MODELO = RAIZ / "models" / "letras.joblib"

modelo = joblib.load(ARQUIVO_MODELO)
modelo.n_jobs = 1
LETRAS = [str(letra) for letra in modelo.classes_]

def probabilidade_letra(pontos, letra):
    probabilidades = modelo.predict_proba([normalizar(pontos)])[0]
    return float(probabilidades[LETRAS.index(letra)])

    