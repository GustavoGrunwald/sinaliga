# Sinaliga

Plataforma gratuita para aprender Libras praticando com a webcam: a pessoa vê
o sinal, repete na câmera e recebe a resposta na hora.

> Em desenvolvimento. Hoje o reconhecimento funciona no computador; o site ainda será feito.

## Resultados

- 20 sinais, 12 pessoas, 1.158 vídeos
- 95,8% de acerto em pessoas que o modelo nunca viu
- Funciona com a mão direita e com a esquerda

Medido nos vídeos de estúdio do MINDS-Libras. Na webcam o acerto pode ser menor.

## Como funciona

1. O MediaPipe encontra os pontos do corpo e das mãos.
2. O `preparar.py` recorta o sinal e o transforma em 30 quadros.
3. Um Random Forest escolhe a palavra.

Cada vídeo entra no treino duas vezes, normal e espelhado, para que o modelo
reconheça o sinal feito com qualquer uma das mãos.

| Arquivo | O que faz |
|---|---|
| `src/features.py` | Normaliza os pontos da mão |
| `src/palavras/baixar_minds.py` | Baixa os vídeos e extrai os pontos |
| `src/palavras/importar_videos.py` | Extrai os pontos de vídeos já baixados |
| `src/palavras/preparar.py` | Prepara um sinal para o modelo |
| `src/palavras/treino_palavras.py` | Avalia por pessoa, treina e salva o modelo |
| `src/palavras/reconhecer.py` | Reconhece os sinais pela webcam |

## Como rodar

Feito com Python 3.13, no Windows.

```
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Coloque o modelo `holistic_landmarker.task`, do MediaPipe, na pasta `models/`. Depois:

```
python src/palavras/baixar_minds.py
python src/palavras/treino_palavras.py
python src/palavras/reconhecer.py
```

O primeiro comando baixa dezenas de GB e leva horas. Ele continua de onde parou
e apaga cada zip depois de extrair os pontos.

Na webcam, faça o sinal e abaixe as mãos para ver a resposta. ESC fecha.

## Próximos passos

- [ ] Servidor com FastAPI
- [ ] Site em React
- [ ] Primeira unidade do curso
- [ ] Mais sinais: pronomes, verbos e frases

## Créditos

Os vídeos são da base [MINDS-Libras](https://zenodo.org/records/2667329),
sob a licença CC BY 4.0.

As fotos de exemplo das letras são da base
[Libras - Brazilian Sign Language](https://www.kaggle.com/datasets/gabrielbraga2536/libras-brazilian-sign-language),
no Kaggle, sob as licenças ODbL e DbCL.
