from fastapi import FastAPI, HTTPException
from server.modelo import LETRAS, LETRAS_MOVIMENTO, probabilidade_letra, probabilidade_movimento
from server.formatos import Tentativa, TentativaMovimento
from fastapi.middleware.cors import CORSMiddleware

PROBABILIDADE_MINIMA = 0.3
PROBABILIDADE_MINIMA_MOVIMENTO = 0.5


app = FastAPI(title="Sinaliga")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/letras")
def listar_letras():
    return sorted(LETRAS + LETRAS_MOVIMENTO)

@app.post("/reconhecer")
def reconhecer(tentativa: Tentativa):
    if tentativa.letra not in LETRAS:
         raise HTTPException(404, f"Não reconhece  {tentativa.letra}")
    probabilidade = probabilidade_letra(tentativa.pontos, tentativa.letra)
    return {"acertou": probabilidade >= PROBABILIDADE_MINIMA, "probabilidade": round(probabilidade, 2)}

@app.post("/reconhecer_movimento")
def reconhecer_movimento(tentativa: TentativaMovimento):
    if tentativa.letra not in LETRAS_MOVIMENTO:
        raise HTTPException(404, f"Não reconhece o movimento {tentativa.letra}")
    probabilidade = probabilidade_movimento(tentativa.quadros, tentativa.letra)
    return {"acertou": probabilidade >= PROBABILIDADE_MINIMA_MOVIMENTO, "probabilidade": round(probabilidade, 2)}
    