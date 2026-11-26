# Para tu script: lo que conviene llevar preparado

# ---- Para tu script {#para-tu-script}
# ---- Tema 5: inferencia bayesiana para datos normales ----

# Posteriori de la media, varianza conocida. Priori N(mu0, sigma02); plana si sigma02 = Inf
norm_post <- function(datos, sigma2, mu0 = 0, sigma02 = Inf, nc = 0.95) {
  n <- length(datos); xbar <- mean(datos)
  prec <- 1 / sigma02 + n / sigma2                      # precisión a posteriori
  w <- (1 / sigma02) / prec                             # peso de la priori
  mu1 <- w * mu0 + (1 - w) * xbar; sigma12 <- 1 / prec
  list(n = n, xbar = xbar, peso = w, mu1 = mu1, sigma12 = sigma12,
       ic = qnorm(c((1 - nc) / 2, (1 + nc) / 2), mu1, sqrt(sigma12)))
}

# Predictiva de la media de m observaciones futuras (m = 1: un dato)
norm_pred <- function(mu1, sigma12, sigma2, m = 1, nc = 0.95) {
  v <- sigma12 + sigma2 / m
  list(media = mu1, var = v, ic = qnorm(c((1 - nc) / 2, (1 + nc) / 2), mu1, sqrt(v)))
}

# Contraste unilateral H0: mu <= corte (o mu >= corte si mayor = TRUE)
norm_test <- function(corte, mu0, sigma02, mu1, sigma12, mayor = FALSE) {
  pi0 <- pnorm(corte, mu0, sqrt(sigma02)); p0 <- pnorm(corte, mu1, sqrt(sigma12))
  if (mayor) { pi0 <- 1 - pi0; p0 <- 1 - p0 }
  c(pri.H0 = pi0, pri.H1 = 1 - pi0, post.H0 = p0, post.H1 = 1 - p0,
    B01 = (p0 / (1 - p0)) / (pi0 / (1 - pi0)))
}

# Factor Bayes de H0: mu = a frente a H1: mu = b, y P(H0 | datos) con P(H0) = pi0
norm_simple <- function(datos, sigma2, a, b, pi0 = 0.5) {
  n <- length(datos); xbar <- mean(datos)
  B01 <- exp(-0.5 * n * ((a - xbar)^2 - (b - xbar)^2) / sigma2)
  c(B01 = B01, post.H0 = pi0 * B01 / (pi0 * B01 + 1 - pi0))
}

# Varianza desconocida, priori 1/sigma^2: la t
t_post <- function(datos, nc = 0.95) {
  n <- length(datos); xbar <- mean(datos); esc <- sd(datos) / sqrt(n)
  list(centro = xbar, escala = esc, gl = n - 1, ic = xbar + c(-1, 1) * qt((1 + nc) / 2, n - 1) * esc)
}
t_prob <- function(datos, corte) {                      # P(mu < corte | datos)
  n <- length(datos); pt((corte - mean(datos)) / (sd(datos) / sqrt(n)), n - 1)
}
t_sim <- function(datos, N) {                           # muestra de la posteriori de la media
  n <- length(datos); mean(datos) + sd(datos) / sqrt(n) * rt(N, n - 1)
}

# Uso con los ejercicios
load("bateria.rdata")
eco <- bateria$horas[bateria$modo == "eco"]; maxi <- bateria$horas[bateria$modo == "max"]
a <- norm_post(eco, sigma2 = 1, mu0 = 8, sigma02 = 0.25)
round(c(a$mu1, a$sigma12, a$ic), 3)
round(norm_pred(a$mu1, a$sigma12, sigma2 = 1, m = 4)$ic, 3)
round(norm_test(7, 8, 0.25, a$mu1, a$sigma12, mayor = TRUE), 3)
round(t_post(maxi, nc = 0.99)$ic, 3)
set.seed(2027); delta <- t_sim(eco, 100000) - t_sim(maxi, 100000)
round(c(mean(delta), quantile(delta, c(0.025, 0.975)), mean(delta > 1)), 3)
