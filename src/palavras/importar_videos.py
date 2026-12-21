import re
import time
from pathlib import Path
import cv2 as cv
import mediapipe
import numpy as np
from mediapipe.tasks.python import BaseOptions, vision

RAIZ = Path(__file__).resolve().parent.parent.parent
MODELO = RAIZ / "models" / "holistic_landmarker.task"
PASTA_VIDEOS = RAIZ / "data" / "minds"
PASTA_PONTOS = RAIZ / "data" / "minds_pontos"
FORMATO_NOME = re.compile(r"\d+([A-Za-z]+)Sinalizador(\d+)-(\d+)")

PONTOS_CORPO = 33
PONTOS_MAO = 21
PONTOS_ROSTO = 478

def ler_nome(video):
    partes = FORMATO_NOME.fullmatch(video.stem)
    if partes is None: return None
    palavra, pessoa, repeticao = partes.groups()
    return palavra.lower(), int(pessoa), int(repeticao) 

def criar_detector():
    opcoes = vision.HolisticLandmarkerOptions(
        base_options=BaseOptions(model_asset_path=str(MODELO)),
        running_mode=vision.RunningMode.VIDEO,
    )
    return vision.HolisticLandmarker.create_from_options(opcoes)

def para_array(pontos, quantidade, frame):
    if not pontos:
        return np.full((quantidade, 3), np.nan, dtype=np.float32)
    altura, largura = frame.shape[:2]
    return np.array([[p.x * largura, p.y * altura, p.z * largura] for p in pontos], dtype=np.float32)

def extrair_pontos(video):
    cam = cv.VideoCapture(str(video))
    fps = cam.get(cv.CAP_PROP_FPS)
    corpo, esquerda, direita, rosto = [], [], [], []
    with criar_detector() as detector:
        while True:
            ok, frame = cam.read()
            if not ok:
                break
            rgb = cv.cvtColor(frame, cv.COLOR_BGR2RGB)
            imagem = mediapipe.Image(image_format=mediapipe.ImageFormat.SRGB, data=rgb)
            tempo_ms = int(len(corpo) * 1000 / fps)
            resultado = detector.detect_for_video(imagem, tempo_ms)
            corpo.append(para_array(resultado.pose_landmarks, PONTOS_CORPO, frame))
            esquerda.append(para_array(resultado.left_hand_landmarks, PONTOS_MAO, frame))
            direita.append(para_array(resultado.right_hand_landmarks, PONTOS_MAO, frame))
            rosto.append(para_array(resultado.face_landmarks, PONTOS_ROSTO, frame))
    cam.release()
    return {"fps": fps, "corpo": np.array(corpo), "esquerda": np.array(esquerda),
            "direita": np.array(direita), "rosto": np.array(rosto)}
           
def porcentagem_vista(pontos):
    return 1 - np.isnan(pontos[:, 0, 0]).mean()
         
            
def main():
    videos = sorted(v for v in PASTA_VIDEOS.rglob("*.mp4") if not v.name.startswith("._"))
    print(f"{len(videos)} vídeos encontrados")
    PASTA_PONTOS.mkdir(parents=True, exist_ok=True)
    
    for i, video in enumerate(videos, start=1):
        dados = ler_nome(video)
        if dados is None:
            print(f"Nome estranho, pulei: {video.name}")
            continue
        destino = PASTA_PONTOS / f"{video.stem}.npz"
        if destino.exists():
            continue
        
        palavra, pessoa, repeticao = dados
        comeco = time.monotonic()
        pontos = extrair_pontos(video)
        if len(pontos["corpo"]) == 0:
            print(f"Vídeo vazio, pulei: {video.name}")
            continue
        np.savez_compressed(destino, palavra=palavra, pessoa=pessoa, repeticao=repeticao, **pontos)
        print(f"[{i}/{len(videos)}] {palavra}: {len(pontos['corpo'])} quadros, "
              f"esquerda {porcentagem_vista(pontos['esquerda']):.0%}, "
              f"direita {porcentagem_vista(pontos['direita']):.0%}, "
              f"{time.monotonic() - comeco:.0f}s")
        


if __name__ == "__main__":
    main()