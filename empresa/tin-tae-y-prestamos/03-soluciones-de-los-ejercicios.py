# Soluciones de los ejercicios y de «¿Qué falla aquí?»
# Del artículo «Financiación: TIN, TAE y préstamos — ejercicios tipo examen con un depósito, la furgoneta de un food truck y dos ofertas para la misma bici eléctrica»
# https://sergiolearns.com/tin-tae-y-prestamos-ejercicios/

def cuota(P, i, n):
    return P * i / (1 - (1 + i) ** -n)

def va(C, i, n):
    return C * (1 - (1 + i) ** -n) / i

def tae(recibido, pago, n):                     # tanteo por bisección
    lo, hi = 1e-9, 1.0
    for _ in range(100):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if va(pago, m, n) > recibido else (lo, m)
    return (1 + m) ** 12 - 1

# Nivel 1: el depósito de 4.000 € al 2,4 % mensual
print(f"N1 TAE {100 * (1.002 ** 12 - 1):.2f} %, 1 año {4000 * 1.002 ** 12:.2f} €, 3 años {4000 * 1.002 ** 36:.2f} €")

# Nivel 2: la furgoneta
i = 0.066 / 12
C = cuota(15000, i, 60)
print(f"N2 cuota {C:.2f} €, mes 1: {15000 * i:.2f} + {C - 15000 * i:.2f}")
print(f"N2 pendiente tras la 24: {va(C, i, 36):.2f} €, intereses {60 * C - 15000:.2f} €, TAE {100 * ((1 + i) ** 12 - 1):.2f} %")

# Nivel 3: la bici
Cx = cuota(1800, 0.007, 18)
print(f"N3 X: cuota {Cx:.2f} €, TAE {100 * (1.007 ** 12 - 1):.2f} %, total {18 * Cx:.2f} €")
print(f"N3 Y: al 5,33 %: {va(100, 1.0533 ** (1 / 12) - 1, 18):.2f} € (recibes 1728), TAE real {100 * tae(1728, 100, 18):.2f} %")
print(f"N3 Y con seguro: TAE {100 * tae(1728, 102, 18):.2f} %, total {18 * 102 + 72} €")

# ¿Qué falla aquí?
print(f"R1 mal {cuota(10000, 0.048, 36):.2f} €, bien {cuota(10000, 0.004, 36):.2f} €")
print(f"R2 mensual de la TAE {100 * (1.0617 ** (1 / 12) - 1):.4f} %")
print(f"R3 TAE real {100 * tae(2970, cuota(3000, 0.005, 12), 12):.2f} %")
