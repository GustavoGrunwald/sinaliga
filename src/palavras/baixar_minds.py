import shutil
import time
import urllib.request
import zipfile
from pathlib import Path
import numpy as np
from importar_videos import ler_nome, extrair_pontos, PASTA_PONTOS, PASTA_VIDEOS

ENDERECO = "https://zenodo.org/api/records/2667329/files/{}/content"
PESSOAS = range(1, 13)
PEDACO = 1024 * 1024
FOLGA_NO_DISCO = 5 * 1024 ** 3
QUATRO_GB = 2 ** 32


def baixar(nome, destino):
    parcial = destino.with_suffix(".parcial")
    while True:
        comeco = parcial.stat().st_size if parcial.exists() else 0
        pedido = urllib.request.Request(ENDERECO.format(nome), headers={"Range": f"bytes={comeco}-"})
        try:
            with urllib.request.urlopen(pedido, timeout=60) as resposta:
                total = int(resposta.headers["Content-Range"].split("/")[1])
                if shutil.disk_usage(destino.parent).free < total - comeco + FOLGA_NO_DISCO:
                    raise SystemExit("Pouco espaço no disco. Libere espaço e rode de novo.")
                with parcial.open("ab") as arquivo:
                    while pedaco := resposta.read(PEDACO):
                        arquivo.write(pedaco)
                        print(f"\r{nome}: {arquivo.tell() / total:.1%}", end="", flush=True)
            if parcial.stat().st_size == total:
                print()
                parcial.rename(destino)
                return
        except OSError as erro:
            print(f"\nInternet falhou ({erro}). Tento de novo em 10 segundos.")
        time.sleep(10)


def consertar_posicoes(pacote, caminho_zip):
    with caminho_zip.open("rb") as bruto:
        for item in pacote.infolist():
            for posicao in (item.header_offset, item.header_offset - QUATRO_GB):
                if posicao < 0:
                    continue
                bruto.seek(posicao)
                if bruto.read(4) == b"PK\x03\x04":
                    item.header_offset = posicao
                    item._end_offset = None
                    break


def extrair_do_zip(caminho_zip):
    temporario = PASTA_VIDEOS / "temporario.mp4"
    with zipfile.ZipFile(caminho_zip) as pacote:
        consertar_posicoes(pacote, caminho_zip)
        itens = [(item, ler_nome(Path(item.filename))) for item in pacote.infolist()
                 if item.filename.endswith(".mp4")]
        itens = [(item, dados) for item, dados in itens if dados is not None]
        for i, (item, (palavra, pessoa, repeticao)) in enumerate(itens, start=1):
            destino = PASTA_PONTOS / f"{Path(item.filename).stem}.npz"
            if destino.exists():
                continue
            with pacote.open(item) as origem, temporario.open("wb") as copia:
                shutil.copyfileobj(origem, copia)
            pontos = extrair_pontos(temporario)
            if len(pontos["corpo"]) == 0:
                print("Vídeo vazio, pulei:", item.filename)
                continue
            np.savez_compressed(destino, palavra=palavra, pessoa=pessoa, repeticao=repeticao, **pontos)
            print(f"[{i}/{len(itens)}] pessoa {pessoa}: {palavra}")
    temporario.unlink(missing_ok=True)


def main():
    PASTA_VIDEOS.mkdir(parents=True, exist_ok=True)
    PASTA_PONTOS.mkdir(parents=True, exist_ok=True)
    for pessoa in PESSOAS:
        nome = f"Sinalizador{pessoa:02}.zip"
        caminho_zip = PASTA_VIDEOS / nome
        ja_tem_pontos = any(PASTA_PONTOS.glob(f"*Sinalizador{pessoa:02}-*.npz"))
        if ja_tem_pontos and not caminho_zip.exists():
            print(nome, "já está pronto")
            continue
        if not caminho_zip.exists():
            baixar(nome, caminho_zip)
        extrair_do_zip(caminho_zip)
        caminho_zip.unlink()
        print(f"Pessoa {pessoa} terminada, zip apagado")
    print("Tudo pronto! Agora rode o treino_palavras.py")


if __name__ == "__main__":
    main()
