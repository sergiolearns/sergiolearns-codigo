# Costes, umbral, productividad y red PERT de la feria
# Del artículo «La dirección de operaciones — teoría con la cafetería de la facultad, la feria de asociaciones y el camino crítico (y por qué calidad no es usar el mejor pan)»
# https://sergiolearns.com/direccion-de-operaciones/

import math
CF, Cu, P = 1200, 1.10, 2.50              # cafetería: fijos al mes, variable por bocadillo, precio
for X in (500, 1000, 1500, 2000):
    CT = CF + Cu * X                       # coste total = fijo + variable
    print(f"X = {X:5d}  CT = {CT:7.2f} €  coste medio = {CT / X:.2f} €")

umbral = CF / (P - Cu)                     # fijos entre lo que deja cada bocadillo
print(f"umbral = {umbral:.2f} -> hay que vender {math.ceil(umbral)}")
print(f"productividad: {720 / 60:.2f} y {990 / 90:.2f} bocadillos/hora")
print(f"nivel de servicio = {100 * 222 / 240:.2f} %")

# red de la feria: actividad -> (origen, destino, días)
acts = {"A": (1, 2, 4), "B": (2, 3, 6), "C": (2, 4, 2),
        "D": (4, 5, 3), "E": (3, 5, 2), "F": (5, 6, 1)}
pronto = {n: 0 for n in range(1, 7)}
for n in range(1, 7):                      # hacia delante: el máximo de lo que llega
    for o, d, t in acts.values():
        if d == n:
            pronto[n] = max(pronto[n], pronto[o] + t)
tarde = {n: pronto[6] for n in range(1, 7)}
for n in range(6, 0, -1):                  # hacia atrás: el mínimo de lo que sale
    for o, d, t in acts.values():
        if o == n:
            tarde[n] = min(tarde[n], tarde[d] - t)
print("duración de la feria:", pronto[6], "días")
for a, (o, d, t) in acts.items():
    h = tarde[d] - pronto[o] - t           # holgura de la actividad
    print(a, "holgura", h, "<- crítica" if h == 0 else "")
