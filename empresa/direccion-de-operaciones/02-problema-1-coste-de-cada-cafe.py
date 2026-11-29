# Problema 1: el coste de cada café
# Del artículo «La dirección de operaciones — práctica guiada con la máquina de café, el puesto de zumos de la feria y la reforma de la barra (cuentas paso a paso)»
# https://sergiolearns.com/direccion-de-operaciones-practica/

def coste(X, CF, Cu):
    CT = CF + Cu * X                 # coste total = fijo + variable
    return CT, CT / X                # y el coste medio

for X in (1000, 2500, 4000, 5000):
    CT, Cme = coste(X, 600, 0.30)
    print(f"{X} cafés: CT = {CT:.2f} €, coste medio = {Cme:.2f} €")
CT, Cme = coste(6000, 600 + 400, 0.30)   # con la segunda máquina
print(f"6000 cafés: CT = {CT:.2f} €, coste medio = {Cme:.2f} €")
