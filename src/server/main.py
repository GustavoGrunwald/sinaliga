from fastapi import FastAPI, HTTPException
from server.modelo import LETRAS, probabilidade_letra
from server.formatos import Tentativa
from fastapi.middleware.cors import CORSMiddleware

PROBABILIDADE_MINIMA = 0.3


app = FastAPI(title="Sinaliga")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/letras")
def listar_letras():
    return LETRAS

@app.post("/reconhecer")
def reconhecer(tentativa: Tentativa):
    if tentativa.letra not in LETRAS:
         raise HTTPException(404, f"Não reconhece  {tentativa.letra}")
    probabilidade = probabilidade_letra(tentativa.pontos, tentativa.letra)
    return {"acertou": probabilidade >= PROBABILIDADE_MINIMA, "probabilidade": round(probabilidade, 2)}
    