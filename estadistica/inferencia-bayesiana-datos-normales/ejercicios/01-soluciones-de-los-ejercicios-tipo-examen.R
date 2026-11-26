# Ejercicios tipo examen del tema 5 de ME2: soluciones
# sergiolearns.com (las entradas salen el 9 de enero de 2027)

# ---- Soluciones · Ejercicio 1
load("bateria.rdata")                           # el data frame se llama bateria
eco <- bateria$horas[bateria$modo == "eco"]     # las 16 medidas en modo eco
n <- length(eco); xbar <- mean(eco)
cat("n =", n, "  EMV =", round(xbar, 3), "\n")

# ---- Soluciones · Ejercicio 1
sigma2 <- 1; mu0 <- 8; sigma02 <- 0.25          # varianza conocida y priori
w <- sigma2 / (sigma2 + n * sigma02)            # peso de la priori
mu1 <- w * mu0 + (1 - w) * xbar                 # media a posteriori
sigma12 <- w * sigma02                          # varianza a posteriori
cat("Peso de la priori:", w, "  Posteriori: N(", round(mu1, 3), ",", round(sigma12, 3), ")\n")

# ---- Soluciones · Ejercicio 1
cat("IC 95 %:", round(qnorm(c(0.025, 0.975), mu1, sqrt(sigma12)), 3), "\n")
cat("P(mu > 7.5 | datos) =", round(1 - pnorm(7.5, mu1, sqrt(sigma12)), 3), "\n")

# ---- Soluciones · Ejercicio 2
corte <- 7
pi0 <- 1 - pnorm(corte, mu0, sqrt(sigma02)); pi1 <- 1 - pi0     # a priori (H0 es la cola derecha)
p0 <- 1 - pnorm(corte, mu1, sqrt(sigma12)); p1 <- 1 - p0        # a posteriori
cat("A priori:     P(H0) =", round(pi0, 3), " P(H1) =", round(pi1, 3), " cociente =", round(pi0 / pi1, 3), "\n")
cat("A posteriori: P(H0) =", round(p0, 3), " P(H1) =", round(p1, 3), " cociente =", round(p0 / p1, 3), "\n")
cat("Factor Bayes B01 =", round((p0 / p1) / (pi0 / pi1), 3), "\n")

# ---- Soluciones · Ejercicio 2
cat("Posteriori plana: N(", round(xbar, 3), ",", round(sigma2 / n, 3), ")\n")
cat("IC 95 %:", round(qnorm(c(0.025, 0.975), xbar, sqrt(sigma2 / n)), 3), "\n")
cat("P(mu >= 7 | datos) =", round(1 - pnorm(7, xbar, sqrt(sigma2 / n)), 3), "\n")

# ---- Soluciones · Ejercicio 2
v1 <- sigma12 + sigma2                          # varianza predictiva de un portátil
cat("Predictiva: N(", round(mu1, 3), ",", round(v1, 3), ")\n")
cat("P(durar menos de 6 h) =", round(pnorm(6, mu1, sqrt(v1)), 3), "\n")
v4 <- sigma12 + sigma2 / 4                      # varianza predictiva de la media de 4
cat("Media de 4 portátiles, al 95 %:", round(qnorm(c(0.025, 0.975), mu1, sqrt(v4)), 3), "\n")

# ---- Soluciones · Ejercicio 3
maxi <- bateria$horas[bateria$modo == "max"]    # las 14 medidas en modo max
shapiro.test(maxi)

# ---- Soluciones · Ejercicio 3
n2 <- length(maxi); xbar2 <- mean(maxi); esc2 <- sd(maxi) / sqrt(n2)
cat("Centro:", round(xbar2, 3), " escala:", round(esc2, 3), " g.l.:", n2 - 1, "\n")
tq <- qt(0.995, n2 - 1)                                        # cuantil para 0.99
cat("Cuantil t:", round(tq, 3), "  IC 99 %:", round(xbar2 + c(-1, 1) * tq * esc2, 3), "\n")
cat("t.test:", round(t.test(maxi, conf.level = 0.99)$conf.int, 3), "\n")
cat("P(mu < 6.5 | datos) =", round(pt((6.5 - xbar2) / esc2, n2 - 1), 3), "\n")

# ---- Soluciones · Ejercicio 4
set.seed(2027)
N <- 100000
mu_eco <- xbar + sd(eco) / sqrt(n) * rt(N, n - 1)          # posteriori de la media en eco
mu_max <- xbar2 + esc2 * rt(N, n2 - 1)                     # posteriori de la media en max
delta <- mu_eco - mu_max                                   # posteriori de la diferencia
cat("Media de delta:", round(mean(delta), 3), "\n")
cat("IC 95 %:", round(quantile(delta, c(0.025, 0.975)), 3), "\n")
cat("P(delta > 0) =", round(mean(delta > 0), 3), "  P(delta > 1) =", round(mean(delta > 1), 3), "\n")

# ---- Soluciones · Bonus
z <- qnorm(0.975); L <- 0.5
n_min <- sigma2 * (4 * z^2 / L^2 - 1 / sigma02)        # la fórmula
cat("n >=", round(n_min, 3), " -> n =", ceiling(n_min), "\n")

# ---- ¿Qué falla aquí? · Fragmento 1: el intervalo demasiado bonito
# Posteriori N(7.1, 0.05): intervalo creíble al 95 %
qnorm(c(0.025, 0.975), 7.1, 0.05)
qnorm(c(0.025, 0.975), 7.1, sqrt(0.05))
