from pydantic import BaseModel, Field

class Tentativa(BaseModel):
    letra: str
    pontos: list[tuple[float, float, float]] = Field(min_length=21, max_length=21)
