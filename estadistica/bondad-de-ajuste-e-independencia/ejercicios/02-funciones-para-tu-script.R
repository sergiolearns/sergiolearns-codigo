# Funciones para tu script
# Del artículo «Bondad de ajuste e independencia — ejercicios tipo examen con R: el dado de la barra, las consumiciones y la encuesta de las fiestas (con chuletario)»
# https://sergiolearns.com/bondad-de-ajuste-e-independencia-ejercicios/

# ---- Bondad de ajuste e independencia: funciones del tema ------------------------

# Ji cuadrado de bondad de ajuste con r parámetros estimados (R no los descuenta)
ajuste_chi <- function(obs, prob, r = 0, alfa = 0.05) {
  stopifnot(abs(sum(prob) - 1) < 1e-8)                  # ¿falta la clase abierta?
  n <- sum(obs); esp <- n * prob
  if (any(esp < 5)) warning("hay esperadas menores que 5: agrupa clases")
  chi <- sum((obs - esp)^2 / esp); gl <- length(obs) - 1 - r
  list(esperadas = esp, residuos = (obs - esp) / sqrt(esp), chi = chi, gl = gl,
       frontera = qchisq(1 - alfa, gl), p_valor = 1 - pchisq(chi, gl))
}

# Junta las clases del final (y del principio) hasta que todas las esperadas lleguen a `minimo`
agrupa <- function(obs, prob, n = sum(obs), minimo = 5) {
  while (length(obs) > 2 && n * prob[length(prob)] < minimo) {      # cola derecha
    k <- length(obs)
    obs <- c(obs[1:(k - 2)], obs[k - 1] + obs[k]); prob <- c(prob[1:(k - 2)], prob[k - 1] + prob[k])
  }
  while (length(obs) > 2 && n * prob[1] < minimo) {                 # cola izquierda
    obs <- c(obs[1] + obs[2], obs[-(1:2)]); prob <- c(prob[1] + prob[2], prob[-(1:2)])
  }
  list(obs = obs, prob = prob)
}

# Ajuste a una Poisson con lambda estimado: valores 0, 1, 2, ... y sus frecuencias
ajuste_poisson <- function(valores, frec, alfa = 0.05) {
  n <- sum(frec); lambda <- sum(valores * frec) / n
  m <- max(valores)
  prob <- c(dpois(0:(m - 1), lambda), 1 - ppois(m - 1, lambda))     # última clase abierta: "m o más"
  obs <- sapply(0:m, function(v) sum(frec[valores == v]))           # por si falta algún valor
  g <- agrupa(obs, prob)
  c(list(lambda = lambda, clases = length(g$obs)), ajuste_chi(g$obs, g$prob, r = 1, alfa = alfa))
}

# Ajuste a una Binomial(m, p) con p estimado: valores 0..m y sus frecuencias
ajuste_binomial <- function(valores, frec, m, alfa = 0.05) {
  n <- sum(frec); p <- sum(valores * frec) / (m * n)
  obs <- sapply(0:m, function(v) sum(frec[valores == v]))
  g <- agrupa(obs, dbinom(0:m, m, p))
  c(list(p = p, clases = length(g$obs)), ajuste_chi(g$obs, g$prob, r = 1, alfa = alfa))
}

# Resumen de una tabla de contingencia: contraste, menor esperada y casillas que se salen
resumen_tabla <- function(tabla) {
  ct <- suppressWarnings(chisq.test(tabla))
  list(chi = unname(ct$statistic), gl = unname(ct$parameter), p_valor = ct$p.value,
       menor_esperada = min(ct$expected), fiable = all(ct$expected >= 5),
       fuera = which(abs(ct$stdres) > 2, arr.ind = TRUE))           # filas y columnas con |residuo| > 2
}

# ---- Comprobación con los ejercicios del tema ---------------------------------------
r2 <- ajuste_poisson(0:6, c(38, 30, 24, 14, 8, 4, 2))
round(c(lambda = r2$lambda, clases = r2$clases, chi = r2$chi, gl = r2$gl, p = r2$p_valor), 3)   # 1.533 5 13.306 3 0.004
r1 <- ajuste_chi(c(21, 22, 19, 24, 23, 41), c(rep(3/20, 5), 1/4))
round(c(chi = r1$chi, gl = r1$gl, p = r1$p_valor), 3)                                           # 1.093 5 0.955
rb <- ajuste_binomial(0:4, c(8, 35, 39, 17, 1), m = 4)                                          # el de la práctica
round(c(p = rb$p, clases = rb$clases, chi = rb$chi, gl = rb$gl, p_valor = rb$p_valor), 3)       # 0.42 4 1.707 2 0.426
fiestas <- read.csv("../datos/fiestas.csv")
rt <- resumen_tabla(table(fiestas$edad, fiestas$actividad))
round(c(chi = rt$chi, gl = rt$gl, p = rt$p_valor, menor = rt$menor_esperada), 4)                # 22.455 4 0.0002 15.7333
