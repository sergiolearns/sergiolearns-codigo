# El portátil de la carrera: cuota, cuadro y TAE (con y sin comisión)
# Del artículo «Financiación: TIN, TAE y préstamos — teoría con el portátil de la carrera, la cuota que no cambia y la comisión que se esconde en la TAE»
# https://sergiolearns.com/tin-tae-y-prestamos/

# El portátil de la carrera: cuota, cuadro y TAE (con y sin comisión)
def cuota(P, i, n):
    # préstamo francés: P = C · (1 - (1+i)^-n) / i, despejando C
    return P * i / (1 - (1 + i) ** -n)

def valor_actual(C, i, n):
    # lo que valen hoy n cuotas de C al tipo i
    return C * (1 - (1 + i) ** -n) / i

def tae(recibido, C, n):
    # tanteo: el tipo mensual que hace valor_actual == recibido
    lo, hi = 1e-9, 1.0
    for _ in range(100):
        m = (lo + hi) / 2
        if valor_actual(C, m, n) > recibido:
            lo = m          # el tipo es mayor: las cuotas valen demasiado
        else:
            hi = m
    return (1 + m) ** 12 - 1   # la equivalencia (1 + TAE) = (1 + im)^12

P, tin, n = 1200, 0.072, 24
im = tin / 12                          # el TIN se divide entre 12
C = cuota(P, im, n)
print(f"Cuota: {C:.2f} €  ·  total: {C * n:.2f} €")

pendiente = P
for mes in range(1, 4):                # las tres primeras filas del cuadro
    intereses = pendiente * im
    amortiza = C - intereses
    pendiente -= amortiza
    print(f"mes {mes}: intereses {intereses:.2f}  amortización {amortiza:.2f}  pendiente {pendiente:.2f}")

print(f"TAE sin comisión: {100 * ((1 + im) ** 12 - 1):.2f} %")
print(f"TAE con comisión del 2 %: {100 * tae(P - 0.02 * P, C, n):.2f} %")
print(f"TAE de la tienda (TIN 0 %, 42 €): {100 * tae(1200 - 42, 100, 12):.2f} %")

# comprobar el anuncio «TAE 9,60 %»
im_tae = 1.096 ** (1 / 12) - 1
print(f"Cuotas al {100 * im_tae:.4f} % mensual: {valor_actual(C, im_tae, n):.2f} € (recibes 1176.00 €)")
