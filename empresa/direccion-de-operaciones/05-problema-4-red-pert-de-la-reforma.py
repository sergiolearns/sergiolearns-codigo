# Problema 4: la reforma de la barra (red PERT)
# Del artículo «La dirección de operaciones — práctica guiada con la máquina de café, el puesto de zumos de la feria y la reforma de la barra (cuentas paso a paso)»
# https://sergiolearns.com/direccion-de-operaciones-practica/

def red(acts, n):
    pronto = {i: 0 for i in range(1, n + 1)}
    for i in range(1, n + 1):                       # hacia delante: máximo
        for o, d, t in acts.values():
            if d == i: pronto[i] = max(pronto[i], pronto[o] + t)
    tarde = {i: pronto[n] for i in range(1, n + 1)}
    for i in range(n, 0, -1):                       # hacia atrás: mínimo
        for o, d, t in acts.values():
            if o == i: tarde[i] = min(tarde[i], tarde[d] - t)
    hol = {a: tarde[d] - pronto[o] - t for a, (o, d, t) in acts.items()}
    return pronto[n], hol

barra = {"A": (1, 2, 1), "B": (2, 3, 3), "C": (2, 4, 4), "D": (3, 5, 2),
         "E": (3, 4, 2), "F": (4, 5, 1), "G": (5, 6, 1)}
dur, hol = red(barra, 6)
print("dura", dur, "días; holguras:", hol)
barra["C"] = (2, 4, 7)                              # la vitrina llega 3 días tarde
print("con el retraso dura", red(barra, 6)[0], "días")
