# Soluciones de los ejercicios: la zumería, la impresora 3D y las dos apps de pádel
# Del artículo «VAN y TIR — ejercicios con un kiosco de zumos, una impresora 3D y dos apps que compiten (y el cuestionario tipo examen para no fallar el signo)»
# https://sergiolearns.com/van-y-tir-ejercicios/

def van(f, i):
    return sum(q / (1 + i) ** t for t, q in enumerate(f))

def tir(f, lo=0.0, hi=1.0):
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

zumeria = [-9000, 3000, 3500, 3800 + 700]
print(f"Nivel 1: VAN {van(zumeria, 0.07):.2f} €, TIR {100 * tir(zumeria):.2f} %, plazo {plazo(zumeria):.2f} años")

impresora = [-6000] + [2200] * 4
hoy = [impresora[0]] + [q / 1.12 ** t for t, q in enumerate(impresora) if t > 0]
print(f"Nivel 2: VAN {van(impresora, 0.12):.2f} €, TIR {100 * tir(impresora):.2f} %, "
      f"plazo {plazo(impresora):.2f} años, descontado {plazo(hoy):.2f} años")

app = [-20000] + [r * 4 - g for r, g in zip([4000, 5000, 6000], [10000, 11000, 12000])]
plataforma = [-8000, 5000, 4000, 3000]
for i in (0.08, 0.10):
    print(f"Nivel 3 al {100 * i:.0f} %: app {van(app, i):.2f} €, plataforma {van(plataforma, i):.2f} €")
print(f"TIR: app {100 * tir(app):.2f} %, plataforma {100 * tir(plataforma):.2f} %, "
      f"cruce {100 * tir([a - b for a, b in zip(app, plataforma)]):.2f} %")
con_p = sum(r / 1.08 ** (t + 1) for t, r in enumerate([4000, 5000, 6000]))
sin_p = -20000 - sum(g / 1.08 ** (t + 1) for t, g in enumerate([10000, 11000, 12000]))
print(f"Precio mínimo de la reserva al 8 %: {-sin_p / con_p:.2f} €")
