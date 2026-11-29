# Problema 3: productividad y nivel de servicio por turnos
# Del artículo «La dirección de operaciones — práctica guiada con la máquina de café, el puesto de zumos de la feria y la reforma de la barra (cuentas paso a paso)»
# https://sergiolearns.com/direccion-de-operaciones-practica/

turnos = {"mañana": (3 * 5 * 5, 1050, 380, 361),   # horas, productos, pedidos, a tiempo
          "tarde":  (2 * 4 * 5, 480, 150, 135)}
for t, (h, prod, ped, ok) in turnos.items():
    print(f"{t}: {h} h, productividad = {prod / h:.2f}/h, servicio = {100 * ok / ped:.2f} %")
H = sum(v[0] for v in turnos.values()); PROD = sum(v[1] for v in turnos.values())
PED = sum(v[2] for v in turnos.values()); OK = sum(v[3] for v in turnos.values())
print(f"semana: productividad = {PROD / H:.2f}/h, servicio = {100 * OK / PED:.2f} %")
