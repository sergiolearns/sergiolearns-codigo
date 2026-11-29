# La cuenta de pérdidas y ganancias, el balance y los ratios de Pantallazo (2026)
# Del artículo «Diagnóstico económico-financiero de la empresa — teoría con la tienda de móviles de Nayra, su balance, su año en números y los ratios que dicen si va bien (y la estación de soldadura que no era un gasto)»
# https://sergiolearns.com/diagnostico-economico-financiero/

# Pantallazo, 2026: la cuenta de pérdidas y ganancias
ventas, compras, personal, otros = 96000, 31000, 38000, 14400
amort = 15000/5 + 2500/5 + 10000/10 + 4000/4     # 5.500 €: lo que se gasta de cada bien
r_explot = ventas - compras - personal - otros - amort
r_fin = 60 - 540                                 # intereses cobrados - intereses pagados
rai = r_explot + r_fin
impuesto = 0.25 * rai if rai > 0 else 0          # sin beneficio no hay impuesto
r_ejer = rai - impuesto
print(f"Explotación {r_explot:.0f} | financiero {r_fin} | antes de impuestos {rai:.0f}")
print(f"Impuesto {impuesto:.0f} | resultado del ejercicio {r_ejer:.0f}")

# El balance a 31 de diciembre: las cinco masas
anc = 6000 + 1500 + 7000 + 1000 + 1800           # estaciones, mobiliario, ordenador, fianza
ac = 7400 + 2600 + 400 + 7635                    # existencias, clientes, caja, banco
pn = 12000 + 4315 + r_ejer                       # capital, reservas, resultado del año
pnc = 3000                                       # préstamo que vence en 2028
pc = 6400 + 3000 + impuesto                      # proveedores, préstamo de 2027, Hacienda
activo, pasivo = anc + ac, pnc + pc
print(f"Activo {activo:.0f} = PN + pasivo {pn + pasivo:.0f}")

# Equilibrio y ratios
print(f"Fondo de maniobra {ac - pc:.0f}")
print(f"Liquidez {ac/pc:.2f} | solvencia {activo/pasivo:.2f} | endeudamiento {pasivo/activo:.2f} | calidad {pc/pasivo:.2f}")
print(f"Margen {r_explot/ventas:.4f} | rotación {ventas/activo:.2f}")
print(f"R. económica {100*r_explot/activo:.2f} % | R. financiera {100*r_ejer/pn:.2f} %")
