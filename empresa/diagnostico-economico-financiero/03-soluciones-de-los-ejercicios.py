# Las soluciones de los tres ejercicios: la academia, el food truck y Tablero
# Del artículo «Diagnóstico económico-financiero de la empresa — ejercicios tipo examen con una academia, un food truck y un café de juegos de mesa que no llega a fin de mes (y el préstamo que nadie partió en dos)»
# https://sergiolearns.com/diagnostico-economico-financiero-ejercicios/

def pyg(ventas, compras, personal, otros, amort, ing_fin=0, gas_fin=0):
    a = ventas - compras - personal - otros - amort
    c = a + ing_fin - gas_fin
    imp = 0.25 * c if c > 0 else 0
    return a, c, imp, c - imp

def ratios(anc, ac, pn, pnc, pc):
    act, pas = anc + ac, pnc + pc
    assert act == pn + pas, "no cuadra"
    return f"FM {ac - pc} | liquidez {ac/pc:.2f} | solvencia {act/pas:.2f} | endeud. {pas/act:.2f} | calidad {pc/pas:.2f}"

# Ejercicio 1: la academia
print("Academia:", ratios(6000 + 4500 + 1500, 800 + 2400 + 5300 + 200, 9000 + 4700, 4000, 2000 + 1000))

# Ejercicio 2: el food truck
a, c, imp, d = pyg(118000, 41300, 44000, 11200, 3000/5 + 60000/10, 0, 1800)
print(f"Guagua: A {a:.0f} C {c:.0f} imp {imp:.0f} D {d:.0f} | margen {a/118000:.4f} rot {118000/72000:.2f}"
      f" RE {100*a/72000:.2f} % RF {100*d/39300:.2f} %")

# Ejercicio 3: Tablero, antes y después
a, c, imp, d = pyg(88000, 29000, 36000, 12000 + 3200 + 1200, 18000/10 + 6000/3 + 3000/5, 0, 1100 + 300)
print(f"Tablero: A {a:.0f} C {c:.0f} imp {imp:.0f} D {d:.0f} | margen {100*a/88000:.2f} % RE {100*a/22200:.2f} % RF {100*d/7200:.2f} %")
anc, ac, pn, pnc, pc = 18400, 3800, 6000 + 600 + d, 4500, 4000 + 3500 + 2800 + imp
print("  antes:      ", ratios(anc, ac, pn, pnc, pc))
pc, pnc = pc - 7500 + 1500, pnc + 6000          # refinanciar: 7.500 a corto -> 1.500 corto + 6.000 largo
print("  refinanciar:", ratios(anc, ac, pn, pnc, pc))
print("  y capital:  ", ratios(anc, ac + 4000, pn + 4000, pnc, pc))
