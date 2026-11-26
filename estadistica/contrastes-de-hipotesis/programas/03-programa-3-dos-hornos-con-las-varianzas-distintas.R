# Programa 3: dos hornos, con las varianzas distintas
# Del artículo «Contrastes de hipótesis — práctica con R: tu propia función para el test z, t.test, var.test y los bollos de dos hornos»
# https://sergiolearns.com/contrastes-de-hipotesis-practica/

hornada <- read.csv("../datos/hornada.csv")

# resumen y gráfico por grupo
tapply(hornada$peso, hornada$horno, function(x) round(c(n = length(x), media = mean(x), s = sd(x)), 3))
boxplot(peso ~ horno, data = hornada, ylab = "peso (g)")

# 1) normalidad de cada grupo
tapply(hornada$peso, hornada$horno, function(x) round(shapiro.test(x)$p.value, 3))

# 2) varianzas: H0: iguales
var.test(peso ~ horno, data = hornada)

# 3) medias: como las varianzas son distintas, Welch (el valor por defecto de t.test)
t.test(peso ~ horno, data = hornada)
