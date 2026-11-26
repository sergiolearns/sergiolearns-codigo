# Programa 3: Gibbs con tres cadenas y un dato raro
# Del artículo «Inferencia bayesiana aproximada — práctica con R: Monte Carlo, Metropolis y Gibbs con datos que se resisten»
# https://sergiolearns.com/inferencia-bayesiana-aproximada-mcmc-practica/

z <- c(1.79, 1.55, 4.52, 3.09, 4.28, 1.33, 2.19, 3.01, 0.81, 1.12, 0.91, 1.42, 1.92,
       0.92, 0.96, 1.00, 1.69, 2.90, 1.77, 1.00, 0.65, 1.54, 2.51, 2.73, 19.40)
yl <- log(z); n <- length(yl)                       # el modelo es normal en log(tiempo)
round(c(n = n, media_t = mean(z), mediana_t = median(z),
        media_log = mean(yl), desv_log = sd(yl)), 3)
# prioris: mu ~ N(m, v) y tau ~ Gamma(a, b), con tau = 1 / sigma^2
gibbs <- function(N, mu_ini, sigma_ini, m = 0.5, v = 1, a = 2, b = 1) {
  mu <- numeric(N); tau <- numeric(N); mu[1] <- mu_ini; tau[1] <- 1 / sigma_ini^2
  for (i in 2:N) {
    prec <- 1 / v + n * tau[i - 1]                  # las precisiones se suman
    mu[i] <- rnorm(1, (m / v + tau[i - 1] * sum(yl)) / prec, sqrt(1 / prec))
    tau[i] <- rgamma(1, a + n / 2, b + sum((yl - mu[i])^2) / 2)   # con la mu nueva
  }
  cbind(mu = mu, sigma = 1 / sqrt(tau))
}
set.seed(53)
inicios <- list(c(-3, 0.2), c(0.5, 1), c(4, 5))    # tres puntos de partida muy distintos
cadenas <- lapply(inicios, function(s) gibbs(5000, s[1], s[2]))
round(sapply(cadenas, function(ch) ch[1:4, "mu"]), 3)   # las 4 primeras mu de cada cadena

quema <- 500
mu <- sapply(cadenas, function(ch) ch[-(1:quema), "mu"])        # matriz 4500 x 3
sg <- sapply(cadenas, function(ch) ch[-(1:quema), "sigma"])
round(rbind(media = colMeans(mu), desv = apply(mu, 2, sd)), 3)
rhat <- function(M) {
  L <- nrow(M)
  B <- L * var(colMeans(M))                         # variabilidad entre cadenas
  W <- mean(apply(M, 2, var))                       # variabilidad dentro de las cadenas
  sqrt(((L - 1) / L * W + B / L) / W)
}
round(c(Rhat_mu = rhat(mu), Rhat_sigma = rhat(sg)), 4)

todo <- do.call(rbind, lapply(cadenas, function(ch) ch[-(1:quema), ]))   # 13 500 muestras
round(apply(todo, 2, function(x) c(media = mean(x), quantile(x, c(0.025, 0.975)))), 3)
set.seed(54)
nuevo <- exp(rnorm(nrow(todo), todo[, "mu"], todo[, "sigma"]))  # predictiva: una carga nueva
round(c(mediana = median(nuevo), quantile(nuevo, c(0.9, 0.99)),
        P_mas_de_5s = mean(nuevo > 5), P_mas_de_19.4 = mean(nuevo > 19.4)), 3)
matplot(sapply(cadenas, function(ch) ch[1:60, "mu"]), type = "l", lty = 1)

set.seed(55)                                        # necesita logpost y metropolis del programa 2
mal <- sapply(c(-3, 0, 3), function(s) metropolis(400, 0.05, s)$eta)
round(c(medias = colMeans(mal), Rhat = rhat(mal)), 3)
