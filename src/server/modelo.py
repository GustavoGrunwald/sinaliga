from pathlib import Path
import joblib
import numpy as np
from features import normalizar, normalizar_sequencia


RAIZ = Path(__file__).resolve().parent.parent.parent
ARQUIVO_MODELO = RAIZ / "models" / "letras.joblib"
ARQUIVO_MOVIMENTO = RAIZ / "models" / "movimento.joblib"
NADA = "_"

modelo = joblib.load(ARQUIVO_MODELO)
modelo.n_jobs = 1
LETRAS = [str(letra) for letra in modelo.classes_]
modelo_movimento = joblib.load(ARQUIVO_MOVIMENTO)
modelo_movimento.n_jobs = 1
CLASSES_MOVIMENTO = [str(letra) for letra in modelo_movimento.classes_]
LETRAS_MOVIMENTO = [letra for letra in CLASSES_MOVIMENTO if letra != NADA]

def probabilidade_letra(pontos, letra):
    probabilidades = modelo.predict_proba([normalizar(pontos)])[0]
    return float(probabilidades[LETRAS.index(letra)])

def probabilidade_movimento(quadros, letra):
    sequencia = normalizar_sequencia(np.array(quadros))
    probabilidades = modelo_movimento.predict_proba([sequencia])[0]
    return float(probabilidades[CLASSES_MOVIMENTO.index(letra)])

    