# Programa 1: el logit de principio a fin
# Del artículo «Regresión logística — práctica con R: logit, probit y efectos marginales con el carné (y un modelo que acierta menos de lo que promete)»
# https://sergiolearns.com/regresion-logistica-practica/

carne <- read.csv("carne.csv", stringsAsFactors = TRUE)   # autoescuela entra como factor
summary(carne)                                            # descriptiva: rangos, medias, niveles
xtabs(~ aprueba + autoescuela, data = carne)              # aprobados por autoescuela

# El modelo: la respuesta a la izquierda, 0/1; family = binomial -> enlace logit
logit <- glm(aprueba ~ clases + edad + autoescuela, data = carne, family = binomial)
summary(logit)

# ¿El factor entero aporta? Devianza que quita cada término, en el orden de la fórmula
anova(logit, test = "Chisq")

# Odds ratio: la exponencial de cada coeficiente
round(exp(coef(logit)), 3)

# Predicción para una alumna nueva (los nombres de columna, idénticos a los del modelo)
x_new <- data.frame(clases = 32, edad = 22, autoescuela = "Faro")
predict(logit, x_new)                        # log(p / (1 - p))
predict(logit, x_new, type = "response")     # p
