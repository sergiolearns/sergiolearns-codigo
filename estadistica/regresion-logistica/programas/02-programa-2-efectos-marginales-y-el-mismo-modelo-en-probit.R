# Programa 2: efectos marginales y el mismo modelo en probit
# Del artículo «Regresión logística — práctica con R: logit, probit y efectos marginales con el carné (y un modelo que acierta menos de lo que promete)»
# https://sergiolearns.com/regresion-logistica-practica/

library(mfx)
carne <- read.csv("carne.csv", stringsAsFactors = TRUE)

# Efectos marginales del logit: dF/dx con las demás variables en su media
logitmfx(aprueba ~ clases + edad + autoescuela, data = carne)

# El mismo modelo con enlace probit
probit <- glm(aprueba ~ clases + edad + autoescuela, data = carne,
              family = binomial(link = "probit"))
round(coef(summary(probit)), 4)
probitmfx(aprueba ~ clases + edad + autoescuela, data = carne)

# La misma alumna de antes, ahora con el probit
x_new <- data.frame(clases = 32, edad = 22, autoescuela = "Faro")
predict(probit, x_new)                       # ahora es un cuantil normal, no un logit
predict(probit, x_new, type = "response")    # p = pnorm(del valor de arriba)
