# Soluciones de los ejercicios (reprografía, lavandería y hackathon)
# Del artículo «La dirección de operaciones — ejercicios tipo examen con la reprografía, la lavandería del colegio mayor y una hackathon con camino crítico»
# https://sergiolearns.com/direccion-de-operaciones-ejercicios/

import math
# Nivel 1: los dossieres de la reprografía
CF, Cu, P = 1500, 1.80, 3.00
for X in (1000, 2500):
    CT = CF + Cu * X
    print(f"{X} dossieres: CT = {CT:.2f} €, coste medio = {CT / X:.2f} €")
print("umbral:", math.ceil(round(CF / (P - Cu), 6)), "dossieres")
print(f"beneficio con 2000: {P * 2000 - (CF + Cu * 2000):.2f} €")
print("para ganar 600 €:", math.ceil(round((CF + 600) / (P - Cu), 6)), "dossieres")

# Nivel 2: la lavandería del colegio mayor
for semana, (h, lav, ok) in {"antes": (3 * 25, 600, 552), "después": (2 * 25, 450, 432)}.items():
    print(f"{semana}: productividad = {lav / h:.2f}/h, nivel de servicio = {100 * ok / lav:.2f} %")

# Nivel 3: la hackathon (actividad -> (origen, destino, días))
def red(acts, n):
    pronto = {i: 0 for i in range(1, n + 1)}
    for i in range(1, n + 1):
        for o, d, t in acts.values():
            if d == i: pronto[i] = max(pronto[i], pronto[o] + t)
    tarde = {i: pronto[n] for i in range(1, n + 1)}
    for i in range(n, 0, -1):
        for o, d, t in acts.values():
            if o == i: tarde[i] = min(tarde[i], tarde[d] - t)
    return pronto[n], {a: tarde[d] - pronto[o] - t for a, (o, d, t) in acts.items()}

hack = {"A": (1, 2, 2), "B": (2, 3, 7), "C": (2, 4, 5), "D": (2, 5, 4),
        "E": (3, 5, 2), "F": (4, 5, 1), "G": (5, 6, 1)}
print("hackathon:", red(hack, 6))
for a, extra in (("B", 2), ("D", 3), ("C", 4)):
    h = dict(hack); o, d, t = h[a]; h[a] = (o, d, t + extra)
    print(f"{a} + {extra} días -> dura {red(h, 6)[0]}")
h = dict(hack); h["B"] = (2, 3, 5); print("B en 5 días -> dura", red(h, 6)[0])
