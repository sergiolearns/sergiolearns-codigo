# Los cuatro problemas de la práctica: apertura, PyG de 2025, dos años comparados y Ruedas del Barranco
# Del artículo «Diagnóstico económico-financiero de la empresa — práctica guiada con el día que abrió Pantallazo, su cuenta de resultados, dos años comparados y una práctica completa resuelta (y el fondo de maniobra que salió negativo el primer día)»
# https://sergiolearns.com/diagnostico-economico-financiero-practica/

# Problema 1: el balance del día que abrió Pantallazo
banco = 12000 + 15000 - 9000 - 10000 - 4000 - 1800
anc = 15000 + 10000 + 4000 + 1800     # estación, mobiliario, ordenador, fianza
ac = banco
pn = 12000
pnc = 12000                            # cuotas de 2025 a 2028
pc = 3000 + 6000                       # cuota de 2024 + deuda con el vendedor
activo, pasivo = anc + ac, pnc + pc
print("Banco:", banco, "| activo:", activo, "| PN + pasivo:", pn + pasivo)
print("Fondo de maniobra:", ac - pc)
print(f"Liquidez {ac/pc:.2f} | solvencia {activo/pasivo:.2f} | endeudamiento {pasivo/activo:.2f} | calidad {pc/pasivo:.2f}")
# (c) repuestos a 60 días: suben a la vez el activo corriente y el pasivo corriente
ac2, pc2 = ac + 3000, pc + 3000
print("Con los repuestos: FM", ac2 - pc2, f"| liquidez {ac2/pc2:.2f}")

# Problema 2: la PyG de Pantallazo en 2025
def pyg(ventas, compras, personal, otros, amort, ing_fin, gas_fin, tipo=0.25):
    a = ventas - compras - personal - otros - amort      # A) explotación
    b = ing_fin - gas_fin                                # B) financiero
    c = a + b                                            # C) antes de impuestos
    imp = c * tipo if c > 0 else 0                       # solo si hay beneficio
    return a, b, c, imp, c - imp                         # ... y D) del ejercicio

amort = 15000/5 + 2500/5 + 10000/10 + 4000/4             # la estación nueva, solo su amortización
otros = 9600 + 2400 + 600 + 400                          # la reparación sí es gasto
a, b, c, imp, d = pyg(76500 + 7500, 27000, 20000 + 13000, otros, amort, 40, 720)   # la cuota de 3.000 no entra
print(f"A {a:.0f} | B {b} | C {c:.0f} | impuesto {imp:.0f} | D {d:.0f}")
# ¿Y si hubiera metido la estación y la cuota como gastos?
a2, b2, c2, imp2, d2 = pyg(84000, 27000, 33000, otros + 2500, amort, 40, 720 + 3000)
print(f"Con las dos trampas: C {c2:.0f} | impuesto {imp2:.0f} | D {d2:.0f}")

# Problema 3: los mismos ratios en dos años
def ratios(anc, ac, pn, pnc, pc, ventas, r_explot, r_ejer):
    activo, pasivo = anc + ac, pnc + pc
    assert activo == pn + pasivo, "el balance no cuadra"
    return {"FM": ac - pc, "liquidez": ac/pc, "solvencia": activo/pasivo, "endeudamiento": pasivo/activo,
            "calidad": pc/pasivo, "margen %": 100*r_explot/ventas, "rotación": ventas/activo,
            "R. económica %": 100*r_explot/activo, "R. financiera %": 100*r_ejer/pn}

r25 = ratios(22800, 8920, 16315, 6000, 9405, 84000, 5500, 3615)
r26 = ratios(17300, 18035, 21280, 3000, 11055, 96000, 7100, 4965)
for k in r25:
    print(f"{k:16} {r25[k]:9.2f} {r26[k]:9.2f}")
for nombre, n, n1 in [("ventas", 96000, 84000), ("personal", 38000, 33000), ("g. financieros", 540, 720), ("resultado", 4965, 3615)]:
    print(f"Evolución de {nombre}: {100*n/n1:.2f}")

# Problema 4: Ruedas del Barranco, de la lista al diagnóstico
amort = 24000/8 + 15000/5 + 8000/5               # el programa empieza a amortizarse en 2027
a, b, c, imp, d = pyg(142000, 38000, 52000, 18000 + 9000, amort, 0, 1400)
print(f"PyG: A {a:.0f} | B {b} | C {c:.0f} | impuesto {imp:.0f} | D {d:.0f}")
anc = 18000 + (15000 - 3000) + 4800 + 3000 + 3000
ac = 9500 + 7200 + 5000 + 3900 + 600
pn, pnc, pc = 20000 + 9000 + d, 19000 - 5000, 5000 + 3000 + imp
print("Activo", anc + ac, "| PN + pasivo", pn + pnc + pc)
r = ratios(anc, ac, pn, pnc, pc, 142000, a, d)
print(" | ".join(f"{k} {v:.2f}" for k, v in r.items()))
print(f"Estructura: PN {pn/(anc + ac):.2f} · PNC {pnc/(anc + ac):.2f} · PC {pc/(anc + ac):.2f}")
