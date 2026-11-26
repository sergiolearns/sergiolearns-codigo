# Programa 2: un ajuste binomial con el parámetro estimado
# Del artículo «Bondad de ajuste e independencia — práctica con R: chisq.test con los boletos de la tómbola, un ajuste binomial y una tabla de contingencia»
# https://sergiolearns.com/bondad-de-ajuste-e-independencia-practica/

# función del tema: ji cuadrado de bondad de ajuste con r parámetros estimados
ajuste_chi <- function(obs, prob, r = 0, alfa = 0.05) {
  stopifnot(abs(sum(prob) - 1) < 1e-8)             # las probabilidades tienen que sumar 1
  n <- sum(obs)
  esp <- n * prob
  if (any(esp < 5)) warning("hay esperadas menores que 5: agrupa clases")
  chi <- sum((obs - esp)^2 / esp)
  gl <- length(obs) - 1 - r                        # k - 1 - parámetros estimados
  list(esperadas = esp, chi = chi, gl = gl, frontera = qchisq(1 - alfa, gl),
       p_valor = 1 - pchisq(chi, gl))
}

aciertos <- 0:4
jugadores <- c(8, 35, 39, 17, 1)
p_gorro <- sum(aciertos * jugadores) / (4 * sum(jugadores))   # 168 aciertos en 400 tiros
p_gorro
round(100 * dbinom(0:4, size = 4, prob = p_gorro), 3)         # esperadas sin agrupar

# la de 4 aciertos no llega a 5: se junta con la de 3
obs <- c(jugadores[1:3], sum(jugadores[4:5]))
prob <- c(dbinom(0:2, 4, p_gorro), sum(dbinom(3:4, 4, p_gorro)))
res <- ajuste_chi(obs, prob, r = 1)                           # r = 1: se ha estimado p
round(res$esperadas, 3)
round(unlist(res[-1]), 3)

barplot(rbind(obs, res$esperadas), beside = TRUE, names.arg = c("0", "1", "2", "3 o 4"),
        legend.text = c("observado", "esperado"), xlab = "aciertos", ylab = "jugadores")
