# Funciones para tu script
# Del artículo «Inferencia bayesiana aproximada — ejercicios tipo examen con R: cadenas de Markov, Monte Carlo, Metropolis-Hastings y Gibbs (con los patinetes del campus)»
# https://sergiolearns.com/inferencia-bayesiana-aproximada-mcmc-ejercicios/

# ---- Tema 9: inferencia bayesiana aproximada ----
# Distribución estacionaria de una matriz de transición P (filas que suman 1)
estacionaria <- function(P) {
  k <- nrow(P)
  solve(rbind(t(diag(k) - P)[-k, , drop = FALSE], 1), c(rep(0, k - 1), 1))
}
# Potencia n de una matriz
mat_pot <- function(P, n) { R <- diag(nrow(P)); for (i in seq_len(n)) R <- R %*% P; R }
# Resumen de una muestra de la posteriori (3 decimales, como en el examen)
resumen_mc <- function(x, prob = 0.95) {
  a <- (1 - prob) / 2
  round(c(media = mean(x), desv = sd(x), quantile(x, c(a, 1 - a))), 3)
}
# Tamaño efectivo de la muestra y error de Monte Carlo de la media
ess <- function(x, lag.max = 100) {
  rho <- acf(x, lag.max = lag.max, plot = FALSE)$acf[-1]
  length(x) / (1 + 2 * sum(rho))
}
error_mc <- function(x) sd(x) / sqrt(ess(x))
# Aproximación normal (Laplace): moda y desviación
laplace <- function(logpost, inicio) {
  o <- optim(inicio, function(x) -logpost(x), method = "BFGS", hessian = TRUE)
  c(moda = o$par, desv = sqrt(1 / o$hessian[1, 1]))
}
# Metropolis con paseo aleatorio normal (propuesta simétrica)
metropolis <- function(logpost, N, paso, inicio) {
  x <- numeric(N); x[1] <- inicio; acc <- 0
  for (i in 2:N) {
    prop <- x[i - 1] + rnorm(1, 0, paso)
    if (log(runif(1)) < logpost(prop) - logpost(x[i - 1])) { x[i] <- prop; acc <- acc + 1 }
    else x[i] <- x[i - 1]
  }
  list(x = x, tasa = acc / (N - 1))
}
# Metropolis-Hastings con propuesta multiplicativa (parámetros positivos)
mh_mult <- function(logpost, N, paso, inicio) {
  x <- numeric(N); x[1] <- inicio; acc <- 0
  for (i in 2:N) {
    prop <- x[i - 1] * exp(rnorm(1, 0, paso))
    logr <- logpost(prop) - logpost(x[i - 1]) + log(prop) - log(x[i - 1])
    if (log(runif(1)) < logr) { x[i] <- prop; acc <- acc + 1 } else x[i] <- x[i - 1]
  }
  list(x = x, tasa = acc / (N - 1))
}
# Gibbs para datos normales: mu ~ N(m, v), tau ~ Gamma(a, b)
gibbs_normal <- function(y, N, m, v, a, b, mu_ini = mean(y), tau_ini = 1 / var(y)) {
  n <- length(y); mu <- numeric(N); tau <- numeric(N); mu[1] <- mu_ini; tau[1] <- tau_ini
  for (i in 2:N) {
    prec <- 1 / v + n * tau[i - 1]
    mu[i] <- rnorm(1, (m / v + tau[i - 1] * sum(y)) / prec, sqrt(1 / prec))
    tau[i] <- rgamma(1, a + n / 2, b + sum((y - mu[i])^2) / 2)
  }
  cbind(mu = mu, sigma = 1 / sqrt(tau))
}
# R-hat de Gelman y Rubin: M es una matriz con una cadena por columna
rhat <- function(M) {
  L <- nrow(M); B <- L * var(colMeans(M)); W <- mean(apply(M, 2, var))
  sqrt(((L - 1) / L * W + B / L) / W)
}
