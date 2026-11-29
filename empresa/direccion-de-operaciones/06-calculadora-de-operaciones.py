# Calculadora de operaciones (umbral, productividad, nivel de servicio)
# Del artículo «La dirección de operaciones — práctica guiada con la máquina de café, el puesto de zumos de la feria y la reforma de la barra (cuentas paso a paso)»
# https://sergiolearns.com/direccion-de-operaciones-practica/

import math
def umbral(CF, P, Cu, objetivo=0):
    """Unidades para cubrir los fijos (y, si se pide, un beneficio objetivo), redondeadas hacia arriba."""
    return math.ceil(round((CF + objetivo) / (P - Cu), 6))   # round: que 225.00000000000003 no suba a 226

def productividad(produccion, factores):
    return produccion / factores

def nivel_servicio(en_plazo, total):
    return 100 * en_plazo / total

print("umbral de los zumos:", umbral(180, 2.00, 0.95))
print("umbral de los bocadillos de la teoría:", umbral(1200, 2.50, 1.10))
print(f"productividad de la mañana: {productividad(1050, 75):.2f}")
print(f"nivel de servicio de la semana: {nivel_servicio(496, 530):.2f} %")
