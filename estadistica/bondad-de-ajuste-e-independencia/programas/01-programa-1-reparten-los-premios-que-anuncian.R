# Programa 1: ¿reparten los premios que anuncian?
# Del artículo «Bondad de ajuste e independencia — práctica con R: chisq.test con los boletos de la tómbola, un ajuste binomial y una tabla de contingencia»
# https://sergiolearns.com/bondad-de-ajuste-e-independencia-practica/

boletos <- read.csv("../datos/boletos.csv")
str(boletos)
table(boletos$premio)                              # orden alfabético: grande, nada, pequeno

# niveles en el orden del cartel
boletos$premio <- factor(boletos$premio, levels = c("nada", "pequeno", "grande"))
obs <- table(boletos$premio)
obs
cartel <- c(0.65, 0.28, 0.07)                      # mismo orden que los niveles
ajuste <- chisq.test(obs, p = cartel)
ajuste
ajuste$expected
round(ajuste$residuals, 3)

# el modelo de detrás: la multinomial
dmultinom(c(203, 74, 23), prob = cartel)           # probabilidad de ver justo este recuento
set.seed(11)
sim <- rmultinom(5, size = 300, prob = cartel)     # cinco tómbolas honradas de 300 boletos
sim
apply(sim, 2, function(x) round(chisq.test(x, p = cartel)$statistic, 3))
