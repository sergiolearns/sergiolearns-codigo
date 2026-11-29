# Los cuatro problemas de la práctica: capitalizar, depósitos, el coche y dos anuncios
# Del artículo «Financiación: TIN, TAE y préstamos — práctica guiada con una beca, tres depósitos, el coche de segunda mano y dos anuncios con letra pequeña»
# https://sergiolearns.com/tin-tae-y-prestamos-practica/

def cuota(P, i, n):
    return P * i / (1 - (1 + i) ** -n)          # préstamo francés

def va(C, i, n):
    return C * (1 - (1 + i) ** -n) / i          # valor actual de n pagos de C

def tae(recibido, pago, n):
    lo, hi = 1e-9, 1.0                          # tanteo por bisección
    for _ in range(100):
        m = (lo + hi) / 2
        if va(pago, m, n) > recibido:
            lo = m
        else:
            hi = m
    return (1 + m) ** 12 - 1                    # (1 + TAE) = (1 + im)^12

# Problema 1: capitalizar y actualizar al 2,5 %
print(f"P1 (a) compuesta {2500 * 1.025 ** 4:.2f} €, simple {2500 * (1 + 0.025 * 4):.2f} €")
hoy = 3000 / 1.025 ** 3
print(f"P1 (b) hoy {hoy:.2f} €; (c) año 2: {hoy * 1.025 ** 2:.2f} = {3000 / 1.025:.2f}")

# Problema 2: TAE de los tres depósitos y del 4 %
for nombre, tin, k in [("A", 0.036, 12), ("B", 0.0362, 4), ("C", 0.0365, 1)]:
    print(f"P2 {nombre}: TAE {100 * ((1 + tin / k) ** k - 1):.2f} %")
im = 1.04 ** (1 / 12) - 1
print(f"P2 (b) mensual {100 * im:.4f} %, TIN {1200 * im:.2f} %")

# Problema 3: el coche
i, C = 0.054 / 12, cuota(6000, 0.054 / 12, 36)
print(f"P3 cuota {C:.2f} €, total {36 * C:.2f} €, intereses {36 * C - 6000:.2f} €")
pendiente = 6000
for mes in range(1, 13):                        # doce filas del cuadro
    pendiente -= C - pendiente * i
print(f"P3 pendiente tras la 12: cuadro {pendiente:.2f} €, valor actual {va(C, i, 24):.2f} €")
print(f"P3 TAE {100 * ((1 + i) ** 12 - 1):.2f} %")

# Problema 4: los dos anuncios
C1 = cuota(8000, 0.0695 / 12, 48)
print(f"P4 anuncio 1: cuota {C1:.2f} €, al 8,01 %: {va(C1, 1.0801 ** (1 / 12) - 1, 48):.2f} € (recibes 7880.00), TAE real {100 * tae(7880, C1, 48):.2f} %")
print(f"P4 anuncio 2: al 4,80 %: {va(203, 1.048 ** (1 / 12) - 1, 12):.2f} € (recibes 2340.00), TAE real {100 * tae(2340, 203, 12):.2f} %")
print(f"P4 anuncio 2 sin los 3 €/mes: TAE {100 * tae(2340, 200, 12):.2f} %")
