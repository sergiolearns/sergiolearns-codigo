# Problema 2: el puesto de zumos de la feria
# Del artículo «La dirección de operaciones — práctica guiada con la máquina de café, el puesto de zumos de la feria y la reforma de la barra (cuentas paso a paso)»
# https://sergiolearns.com/direccion-de-operaciones-practica/

import math
def umbral(CF, P, Cu, objetivo=0):
    return (CF + objetivo) / (P - Cu)   # (fijos + lo que se quiere ganar) / margen

def beneficio(X, CF, P, Cu):
    return P * X - (CF + Cu * X)        # ingresos - costes totales

CF, Cu = 60 + 120, 0.95
u = umbral(CF, 2.00, Cu)
print(f"a) umbral = {u:.2f} -> {math.ceil(u)} zumos")
print(f"b) beneficio con 250 = {beneficio(250, CF, 2.00, Cu):.2f} €")
u2 = umbral(CF, 1.50, Cu)
print(f"c) umbral a 1,50 = {u2:.2f} -> {math.ceil(u2)}; con 250: {beneficio(250, CF, 1.50, Cu):.2f} €")
u3 = umbral(CF, 2.00, Cu, objetivo=100)
print(f"d) para ganar 100 €: {u3:.2f} -> {math.ceil(u3)} zumos")
