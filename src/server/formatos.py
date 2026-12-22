from typing import Annotated
from pydantic import BaseModel, Field

Ponto = tuple[float, float, float]
Mao = Annotated[list[Ponto], Field(min_length=21, max_length=21)]

class Tentativa(BaseModel):
    letra: str
    pontos: Mao

class TentativaMovimento(BaseModel):
    letra: str
    quadros: list[Mao] = Field(min_length=30, max_length=30)
