# Programa 3: ¿el premio depende de la hora?
# Del artículo «Bondad de ajuste e independencia — práctica con R: chisq.test con los boletos de la tómbola, un ajuste binomial y una tabla de contingencia»
# https://sergiolearns.com/bondad-de-ajuste-e-independencia-practica/

boletos <- read.csv("../datos/boletos.csv")
boletos$premio <- factor(boletos$premio, levels = c("nada", "pequeno", "grande"))

boletos$franja <- factor(boletos$franja, levels = c("tarde", "noche", "madrugada"))   # orden del reloj
tabla <- table(boletos$franja, boletos$premio)
addmargins(tabla)                                  # con totales de fila y de columna
round(100 * prop.table(tabla, margin = 1), 1)      # porcentajes por fila: cada franja suma 100

indep <- chisq.test(tabla)
indep
round(indep$expected, 2)
round(indep$stdres, 2)
