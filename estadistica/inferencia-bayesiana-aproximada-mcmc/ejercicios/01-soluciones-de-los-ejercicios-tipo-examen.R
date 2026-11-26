# Soluciones de los ejercicios tipo examen
# Del artículo «Inferencia bayesiana aproximada — ejercicios tipo examen con R: cadenas de Markov, Monte Carlo, Metropolis-Hastings y Gibbs (con los patinetes del campus)»
# https://sergiolearns.com/inferencia-bayesiana-aproximada-mcmc-ejercicios/
# Necesita datos/patinetes.rdata en el directorio de trabajo

# ---- Solución del ejercicio 1 ----
P <- matrix(c(0.5, 0.4, 0.1,
              0.3, 0.4, 0.3,
              0.6, 0.0, 0.4), 3, byrow = TRUE,
            dimnames = list(c("D", "U", "C"), c("D", "U", "C")))
p0 <- c(0, 0, 1)
round(p0 %*% P %*% P, 3)                          # apartado 1: fila C de P^2
A <- rbind(t(diag(3) - P)[1:2, ], 1)              # dos ecuaciones de balance + suma 1
pi_est <- solve(A, c(0, 0, 1))
round(pi_est, 3)
P10 <- diag(3); for (i in 1:10) P10 <- P10 %*% P  # P elevada a 10
round(P10, 3)
set.seed(1)
est <- numeric(5000); est[1] <- 3                 # 3 = C
for (i in 2:5000) est[i] <- sample(1:3, 1, prob = P[est[i - 1], ])
round(table(factor(est, levels = 1:3, labels = c("D", "U", "C"))) / 5000, 3)
round(26 * pi_est, 1)

# ---- Solución del ejercicio 2 ----
load("patinetes.rdata")
n <- length(esperas); S <- sum(esperas)
c(n = n, S = S)
a1 <- 3 + n; b1 <- 6 + S                           # posteriori Gamma(a1, b1)
round(c(media_theta = a1 / b1, media_espera = b1 / (a1 - 1)), 3)
set.seed(2)
N <- 10000
th <- rgamma(N, a1, b1)
m <- 1 / th                                        # espera media, muestra a muestra
round(c(media_MC = mean(m), error_MC = sd(m) / sqrt(N)), 3)
round(quantile(m, c(0.025, 0.975)), 3)
# m > 4 es lo mismo que theta < 1/4: la exacta sale de pgamma
round(c(P_mas_de_4 = mean(m > 4), exacta = pgamma(1 / 4, a1, b1)), 3)
set.seed(3)
nueva <- rexp(N, th)                               # una espera nueva por cada theta
round(c(P_mas_de_10 = mean(nueva > 10), exacta = (b1 / (b1 + 10))^a1), 3)

# ---- Solución del ejercicio 3 ----
load("patinetes.rdata")
ny <- length(averias); sy <- sum(averias)
c(n = ny, suma = sy, media = round(mean(averias), 3))
logpost <- function(l) ifelse(l <= 0, -Inf,
                              sy * log(l) - ny * l + dlnorm(l, log(3), 0.5, log = TRUE))
mh <- function(N, paso, inicio) {
  l <- numeric(N); l[1] <- inicio; acc <- 0
  for (i in 2:N) {
    prop <- l[i - 1] * exp(rnorm(1, 0, paso))            # propuesta multiplicativa
    logr <- logpost(prop) - logpost(l[i - 1]) +
            log(prop) - log(l[i - 1])                    # corrección de Hastings
    if (log(runif(1)) < logr) { l[i] <- prop; acc <- acc + 1 } else l[i] <- l[i - 1]
  }
  list(l = l, tasa = acc / (N - 1))
}
ess <- function(x) {
  rho <- acf(x, lag.max = 100, plot = FALSE)$acf[-1]
  length(x) / (1 + 2 * sum(rho))
}
set.seed(4)
m <- mh(20000, 0.3, 10)
x <- m$l[-(1:1000)]
round(c(tasa = m$tasa, media = mean(x), desv = sd(x), ESS = ess(x)), 3)
round(quantile(x, c(0.025, 0.975)), 3)
round(mean(x > 4), 3)
set.seed(4)
m2 <- mh(20000, 0.02, 10); x2 <- m2$l[-(1:1000)]
round(c(tasa = m2$tasa, media = mean(x2), ESS = ess(x2)), 3)
k <- integrate(function(z) exp(logpost(z)), 0.5, 10)$value           # apartado 5
round(c(media = integrate(function(z) z * exp(logpost(z)) / k, 0.5, 10)$value,
        P_mayor_4 = integrate(function(z) exp(logpost(z)) / k, 4, 10)$value), 3)

# ---- Solución del ejercicio 4 ----
load("patinetes.rdata")
y <- autonomia; n <- length(y)
round(c(n = n, suma = sum(y), media = mean(y), desv = sd(y)), 3)
gibbs <- function(N, mu_ini, tau_ini, m = 25, v = 4, a = 2, b = 10) {
  mu <- numeric(N); tau <- numeric(N); mu[1] <- mu_ini; tau[1] <- tau_ini
  for (i in 2:N) {
    prec <- 1 / v + n * tau[i - 1]
    mu[i] <- rnorm(1, (m / v + tau[i - 1] * sum(y)) / prec, sqrt(1 / prec))
    tau[i] <- rgamma(1, a + n / 2, b + sum((y - mu[i])^2) / 2)
  }
  cbind(mu = mu, sigma = 1 / sqrt(tau))
}
set.seed(5)
g <- gibbs(10000, 0, 1)[-(1:500), ]
round(apply(g, 2, function(x) c(media = mean(x), quantile(x, c(0.025, 0.975)))), 3)
round(c(P_mu_menor_24 = mean(g[, "mu"] < 24)), 3)
set.seed(6)
nuevo <- rnorm(nrow(g), g[, "mu"], g[, "sigma"])       # predictiva: un patinete nuevo
round(c(P_menos_de_20 = mean(nuevo < 20), quantile(nuevo, 0.05)), 3)
