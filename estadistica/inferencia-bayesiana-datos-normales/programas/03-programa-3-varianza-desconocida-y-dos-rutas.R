# Programa 3: varianza desconocida y dos rutas
# sergiolearns.com/inferencia-bayesiana-datos-normales-practica-con-r/ (ME2, tema 5)

avenida <- c(28, 31, 26, 30, 27, 33, 29, 25, 30, 28, 32, 29)
barranco <- c(27, 24, 29, 26, 25, 28, 23, 27, 26, 25)

# Resumen de la posteriori de la media (varianza desconocida, priori no informativa)
post_t <- function(datos, nc = 0.95) {
  n <- length(datos); xbar <- mean(datos); esc <- sd(datos) / sqrt(n)
  ic <- xbar + c(-1, 1) * qt((1 + nc) / 2, n - 1) * esc               # intervalo exacto (t)
  s2c <- var(datos) * (1 + 20 / n^2)^2                                # varianza corregida de los apuntes
  ic_aprox <- xbar + c(-1, 1) * qnorm((1 + nc) / 2) * sqrt(s2c / n)   # intervalo aproximado (normal)
  c(n = n, centro = xbar, escala = esc, ic1 = ic[1], ic2 = ic[2], ap1 = ic_aprox[1], ap2 = ic_aprox[2])
}
round(rbind(avenida = post_t(avenida), barranco = post_t(barranco)), 3)
round(c(t.test(avenida)$conf.int), 3)                 # el intervalo clásico de la avenida

# Muestra de la posteriori de la media de una ruta
sim_post <- function(datos, N) mean(datos) + sd(datos) / sqrt(length(datos)) * rt(N, length(datos) - 1)

set.seed(2027)
N <- 100000
delta <- sim_post(avenida, N) - sim_post(barranco, N) # avenida menos barranco
round(c(media = mean(delta), quantile(delta, c(0.025, 0.975)), "P(>0)" = mean(delta > 0), "P(>2)" = mean(delta > 2)), 3)

# Las dos posterioris, dibujadas
esc_a <- sd(avenida) / sqrt(12); esc_b <- sd(barranco) / sqrt(10)
curve(dt((x - 26) / esc_b, 9) / esc_b, 22, 33, lwd = 2, lty = 2, xlab = "mu", ylab = "Densidad")
curve(dt((x - 29) / esc_a, 11) / esc_a, add = TRUE, lwd = 2)
legend("topright", c("Avenida", "Barranco"), lty = c(1, 2), lwd = 2)
