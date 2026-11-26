# Genera los ficheros de datos del tema (con su semilla, salen siempre los mismos)

# ---- Cómo usar este artículo
local({
  set.seed(1066)
  n <- 80
  motor <- factor(sample(c("diesel", "gasolina", "glp"), n, replace = TRUE, prob = c(0.45, 0.4, 0.15)))
  anios <- sample(1:14, n, replace = TRUE)
  km <- round(pmax(5, anios * 14 + rnorm(n, 0, 22)))
  cv <- round(runif(n, 70, 180) / 5) * 5
  itv <- sample(1:24, n, replace = TRUE)
  efm <- c(diesel = 0, gasolina = -0.07, glp = -0.16)[as.character(motor)]
  euros <- round(exp(9.55 - 0.0032 * km - 0.070 * anios + 0.0042 * cv + efm + rnorm(n, 0, 0.11)) / 50) * 50
  write.csv(data.frame(euros, km, anios, cv, motor, itv), "coches.csv", row.names = FALSE)
})

# ---- El modelo de verdad: regresión múltiple
local({
  set.seed(606)
  n <- 60
  zona <- factor(sample(c("Guanarteme", "Schamann", "Vegueta"), n, replace = TRUE, prob = c(0.4, 0.3, 0.3)))
  metros <- round(runif(n, 35, 110))
  habs <- pmax(1, pmin(4, round(metros / 28 + rnorm(n, 0, 0.45))))
  terraza <- rbinom(n, 1, 0.3)
  efz <- c(Guanarteme = 0, Schamann = -0.28, Vegueta = -0.10)[as.character(zona)]
  euros <- round(exp(6.02 + 0.0095 * metros + efz + 0.09 * terraza + rnorm(n, 0, 0.09)) / 5) * 5
  write.csv(data.frame(euros, metros, habs, zona, terraza), "pisos.csv", row.names = FALSE)
})
