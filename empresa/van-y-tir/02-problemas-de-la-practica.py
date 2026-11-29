# Los cuatro problemas de la práctica: la base del sur, su TIR, dos flotas y el precio mínimo
# Del artículo «VAN y TIR — práctica guiada con la ampliación de Brisa Patín, la TIR acorralada a mano y el precio mínimo de un viaje (paso a paso, como en la práctica que cuenta)»
# https://sergiolearns.com/van-y-tir-practica/

def van(f, i):
    # cada flujo dividido entre (1 + i) elevado a su año
    return sum(q / (1 + i) ** t for t, q in enumerate(f))

def tir(f, lo=0.0, hi=1.0):
    # bisección: se queda con la mitad en la que el VAN cambia de signo
    for _ in range(100):
        m = (lo + hi) / 2
        if van(f, lo) * van(f, m) <= 0:
            hi = m
        else:
            lo = m
    return (lo + hi) / 2

def plazo(f):
    acumulado = f[0]
    for t in range(1, len(f)):
        if acumulado + f[t] >= 0:
            return t - 1 + (-acumulado) / f[t]
        acumulado += f[t]

# Problemas 1 y 2: la base del sur (el último flujo con los 1.500 € de la venta)
viajes, pagos, residual = [3000, 3700, 3800], [4500, 5100, 5400], 1500
base = [-14000] + [v * 3 - g for v, g in zip(viajes, pagos)]
base[-1] += residual
print("Flujos:", base)
print(f"VAN al 8 %: {van(base, 0.08):.2f} €")
for i in (0.10, 0.12, 0.13, 0.15):
    print(f"  VAN al {100 * i:.0f} %: {van(base, i):.2f} €")
print(f"TIR: {100 * tir(base):.2f} %   plazo: {plazo(base):.2f} años")

# Problema 3: dos flotas excluyentes al 9 %
nueva, reacond = [-30000, 12000, 13000, 17000], [-16000, 9000, 8000, 5000]
for nombre, f in (("nueva", nueva), ("reacondicionada", reacond)):
    print(f"{nombre}: VAN {van(f, 0.09):.2f} €, TIR {100 * tir(f):.2f} %, plazo {plazo(f):.2f} años")
diferencia = [a - b for a, b in zip(nueva, reacond)]
print(f"Se cruzan en {100 * tir(diferencia):.2f} %")

# Problema 4: precio mínimo al 8 % y al 15 %
for i in (0.08, 0.15):
    con_p = sum(v / (1 + i) ** (t + 1) for t, v in enumerate(viajes))
    sin_p = -14000 - sum(g / (1 + i) ** (t + 1) for t, g in enumerate(pagos)) + residual / (1 + i) ** 3
    print(f"Precio mínimo al {100 * i:.0f} %: {-sin_p / con_p:.2f} €")
