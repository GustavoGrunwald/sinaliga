from  pathlib import Path
import csv
import json
import urllib.request

ARQUIVO = Path(__file__).resolve().parent.parent.parent / "data" / "letras" / "minhas.csv"

ENDERECO = "http://127.0.0.1:8000/reconhecer"

def exemplo(letra):
    with ARQUIVO.open(newline="") as f:
        for linha in csv.reader(f):
            if linha and linha[0] == letra:
                numeros = [float(n) for n in linha[1:]]
                return [numeros[i:i + 3] for i in range(0, 63, 3)]
      
def reconhecer(letra, pontos):
    dados = json.dumps({"letra": letra, "pontos": pontos}).encode()
    pedido = urllib.request.Request(ENDERECO, dados, {"Content-Type": "application/json"})   
    with urllib.request.urlopen(pedido) as resposta:
        return json.load(resposta)


def main():
    mao_a = exemplo('a')
    print("Mão A, pedindo A:", reconhecer("A", mao_a))
    print("Mão A, pedindo L:", reconhecer("L", mao_a))

if __name__ == "__main__":
    main()
