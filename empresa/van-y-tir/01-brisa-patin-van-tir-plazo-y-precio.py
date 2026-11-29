# La flota de Brisa Patín: VAN, TIR, plazo de recuperación y precio mínimo
# Del artículo «VAN y TIR — teoría con una flota de patinetes, flujos llevados a hoy y la tasa que deja el VAN en cero (y por qué sumar los flujos tal cual engaña)»
# https://sergiolearns.com/van-y-tir/

# Flujos de Brisa Patín: año 0 (desembolso) y años 1 a 4 (el último con el valor residual)
flujos = [-25000, 8000, 10000, 9000, 6000 + 2500]

def van(f, i):
    # cada flujo dividido entre (1 + i) elevado a su año; el del año 0 queda igual
    return sum(q / (1 + i) ** t for t, q in enumerate(f))

def tir(f, lo=0.0, hi=1.0):
    # bisección: si el VAN cambia de signo entre lo y la mitad, la TIR está en esa mitad
    for _ in range(100):
        m = (lo + hi) / 2
        if van(f, lo) * van(f, m) <= 0:
            hi = m
        else:
            lo = m
    return (lo + hi) / 2

def plazo(f):
    # suma el flujo acumulado hasta que deja de ser negativo y reparte el último año
    acumulado = f[0]
    for t in range(1, len(f)):
        if acumulado + f[t] >= 0:
            return t - 1 + (-acumulado) / f[t]
        acumulado += f[t]

for i in (0, 0.10, 0.15, 0.18):
    print(f"VAN al {100 * i:.0f} %: {van(flujos, i):.2f} €")
print(f"TIR: {100 * tir(flujos):.2f} %")
print(f"Plazo de recuperación: {plazo(flujos):.2f} años")

# Problema inverso: precio por viaje que deja el VAN al 10 % en cero
viajes, pagos, residual, i = [6000, 7000, 7000, 6000], [10000, 11000, 12000, 12000], 2500, 0.10
con_p = sum(v / (1 + i) ** (t + 1) for t, v in enumerate(viajes))
sin_p = -25000 - sum(g / (1 + i) ** (t + 1) for t, g in enumerate(pagos)) + residual / (1 + i) ** 4
print(f"Precio mínimo: {-sin_p / con_p:.2f} € por viaje")
