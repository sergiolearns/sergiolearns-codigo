# Programa 2: una proporción con una priori que no es Beta
# Del artículo «Inferencia bayesiana aproximada — práctica con R: Monte Carlo, Metropolis y Gibbs con datos que se resisten»
# https://sergiolearns.com/inferencia-bayesiana-aproximada-mcmc-practica/

y <- 37; nn <- 60
# log-posteriori sin normalizar en escala logit: log-verosimilitud + log-priori N(0, 1.5)
logpost <- function(eta) y * eta - nn * log(1 + exp(eta)) + dnorm(eta, 0, 1.5, log = TRUE)
metropolis <- function(N, paso, inicio) {
  eta <- numeric(N); eta[1] <- inicio; acc <- 0
  for (i in 2:N) {
    prop <- eta[i - 1] + rnorm(1, 0, paso)                        # propuesta simétrica
    if (log(runif(1)) < logpost(prop) - logpost(eta[i - 1])) {    # aceptar con min(1, r)
      eta[i] <- prop; acc <- acc + 1
    } else eta[i] <- eta[i - 1]                                   # rechazar = repetir
  }
  list(eta = eta, tasa = acc / (N - 1))
}
# tamaño efectivo: N / (1 + 2 * suma de autocorrelaciones)
ess <- function(x) {
  rho <- acf(x, lag.max = 100, plot = FALSE)$acf[-1]
  length(x) / (1 + 2 * sum(rho))
}

set.seed(37)                                        # tanda piloto: 3000 iteraciones por paso
piloto <- sapply(c(0.05, 0.2, 0.6, 2, 6), function(ps) {
  m <- metropolis(3000, ps, 0)
  c(paso = ps, tasa = m$tasa, ESS = ess(m$eta[-(1:300)]))
})
round(t(piloto), 3)

set.seed(38)                                        # tanda definitiva con el mejor paso
m <- metropolis(20000, 0.6, -3)                     # empieza adrede lejos: eta = -3 es p = 0.047
round(m$eta[1:8], 3)
eta <- m$eta[-(1:1000)]                             # calentamiento fuera
p <- 1 / (1 + exp(-eta))                            # de logit a proporción
round(c(tasa = m$tasa, ESS = ess(eta)), 3)
round(c(media = mean(p), desv = sd(p), quantile(p, c(0.025, 0.975)),
        P_mayoria = mean(p > 0.5)), 3)
# comparación: con priori uniforme Beta(1, 1) la posteriori sería Beta(38, 24)
round(c(media = 38 / 62, qbeta(c(0.025, 0.975), 38, 24), P_mayoria = 1 - pbeta(0.5, 38, 24)), 3)
plot(m$eta[1:200], type = "l"); hist(p, freq = FALSE, breaks = 30)

set.seed(39)
futuras <- rbinom(length(p), 200, p)               # una predicción por cada muestra de p
round(c(media = mean(futuras), quantile(futuras, c(0.025, 0.975)),
        P_menos_de_100 = mean(futuras < 100)), 3)
