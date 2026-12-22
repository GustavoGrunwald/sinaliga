from  pathlib import Path
import csv
import json
import urllib.request

PASTA = Path(__file__).resolve().parent.parent.parent / "data" / "letras"
ARQUIVO = PASTA / "minhas.csv"
ARQUIVO_MOVIMENTO = PASTA / "movimento.csv"

ENDERECO = "http://127.0.0.1:8000"

def exemplo_movimento(letra):
    with ARQUIVO_MOVIMENTO.open(newline="") as f:
        for linha in csv.reader(f):
            if linha and linha[0].upper() == letra:
                numeros = [float(n) for n in linha[1:]]
                pontos = [numeros[i:i + 3] for i in range(0, len(numeros), 3)]
                return [pontos[i:i + 21] for i in range(0, len(pontos), 21)]

def exemplo(letra):
    with ARQUIVO.open(newline="") as f:
        for linha in csv.reader(f):
            if linha and linha[0] == letra:
                numeros = [float(n) for n in linha[1:]]
                return [numeros[i:i + 3] for i in range(0, 63, 3)]
      
def enviar(endereco, dados):
    corpo = json.dumps(dados).encode()
    pedido = urllib.request.Request(ENDERECO + endereco, corpo, {"Content-Type": "application/json"})
    with urllib.request.urlopen(pedido) as resposta:
        return json.load(resposta)


def reconhecer(letra, pontos):
    return enviar("/reconhecer", {"letra": letra, "pontos": pontos})


def reconhecer_movimento(letra, quadros):
    return enviar("/reconhecer_movimento", {"letra": letra, "quadros": quadros})


def main():
    mao_a = exemplo('a')
    print("Mão A, pedindo A:", reconhecer("A", mao_a))
    print("Mão A, pedindo L:", reconhecer("L", mao_a))
    
    movimento_j = exemplo_movimento("J")
    print("Movimento J, pedindo J:", reconhecer_movimento("J", movimento_j))
    print("Movimento J, pedindo Z:", reconhecer_movimento("Z", movimento_j))

if __name__ == "__main__":
    main()
