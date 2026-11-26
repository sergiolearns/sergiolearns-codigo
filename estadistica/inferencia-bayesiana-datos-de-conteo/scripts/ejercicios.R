# Código de: sergiolearns.com/inferencia-bayesiana-datos-de-conteo-ejercicios/

# ---- Cómo usar este artículo ----
load("guaguas.rdata")     # crea el data frame «guaguas»
str(guaguas)

# ---- Ejercicio 2: los mensajes del grupo de clase (12 puntos) ----
mensajes <- c(14, 19, 11, 17, 20, 15)

# ---- Ejercicio 3: dos paradas y una espera (12 puntos) ----
espera <- c(12, 4, 25, 9, 16, 3, 18)

# ---- Soluciones · Ejercicio 1 ----
load("guaguas.rdata")
x <- guaguas$llenas
n <- length(x); s <- sum(x)
round(c(n = n, s = s, emv = s / n), 3)

# ---- Soluciones · Ejercicio 1 ----
a <- s + 0.5; b <- n
round(c(a = a, b = b, media = a / b), 3)
round(qgamma(c(0.025, 0.975), a, b), 3)

# ---- Soluciones · Ejercicio 1 ----
lambda0 <- 2
z <- (mean(x) - lambda0) / sqrt(lambda0 / n)
round(c(z = z, p_valor = 2 * (1 - pnorm(abs(z)))), 3)

# ---- Soluciones · Ejercicio 1 ----
log_f0 <- s * log(lambda0) - n * lambda0
log_m1 <- lgamma(s + 2) - (s + 2) * log(n + 1)
B01 <- exp(log_f0 - log_m1)
p0 <- 0.5 * B01 / (0.5 * B01 + 0.5)
round(c(B01 = B01, p0 = p0, p1 = 1 - p0), 3)

# ---- Soluciones · Ejercicio 2 ----
mensajes <- c(14, 19, 11, 17, 20, 15)
alfa0 <- 9; beta0 <- 0.75
alfa1 <- alfa0 + sum(mensajes); beta1 <- beta0 + length(mensajes)
round(c(alfa1 = alfa1, beta1 = beta1, media = alfa1 / beta1,
        mediana = qgamma(0.5, alfa1, beta1), moda = (alfa1 - 1) / beta1), 3)
round(qgamma(c(0.025, 0.975), alfa1, beta1), 3)

# ---- Soluciones · Ejercicio 2 ----
p1 <- beta1 / (beta1 + 1)
round(c(P_15 = dnbinom(15, alfa1, p1), P_mas_de_20 = 1 - pnbinom(20, alfa1, p1),
        media = alfa1 / beta1, varianza = alfa1 / beta1 * (1 + 1 / beta1)), 3)
y <- 0:35
plot(y, dnbinom(y, alfa1, p1), type = "h", lwd = 3, xlab = "mensajes en la próxima hora", ylab = "predictiva")

# ---- Soluciones · Ejercicio 2 ----
p4 <- beta1 / (beta1 + 4)
round(c(media = 4 * alfa1 / beta1, inf = qnbinom(0.025, alfa1, p4), sup = qnbinom(0.975, alfa1, p4),
        mas_de_70 = 1 - pnbinom(70, alfa1, p4)), 3)
pi0 <- pgamma(14, alfa0, beta0); q0 <- pgamma(14, alfa1, beta1)
round(c(pi0 = pi0, p0 = q0, p1 = 1 - q0, B10 = ((1 - q0) / q0) / ((1 - pi0) / pi0)), 3)

# ---- Soluciones · Ejercicio 3 ----
load("guaguas.rdata")
tot <- tapply(guaguas$llenas, guaguas$parada, sum)
dias <- tapply(guaguas$llenas, guaguas$parada, length)
rbind(llenas = tot, dias = dias)

# ---- Soluciones · Ejercicio 3 ----
set.seed(2027)
N <- 100000
lambdaE <- rgamma(N, 1 + 30, 1 + 10)
lambdaA <- rgamma(N, 1 + 16, 1 + 10)
delta <- lambdaE - lambdaA; cociente <- lambdaE / lambdaA
round(c(media = mean(delta), quantile(delta, c(0.025, 0.975)), prob_pos = mean(delta > 0)), 3)
round(quantile(cociente, c(0.025, 0.975)), 3)
hist(delta, breaks = 40, freq = FALSE, main = "", xlab = "delta")
abline(v = 0, lty = 2)

# ---- Soluciones · Ejercicio 3 ----
espera <- c(12, 4, 25, 9, 16, 3, 18)
a <- 1 + length(espera); b <- 10 + sum(espera)
round(c(a = a, b = b, emv = length(espera) / sum(espera), media_tasa = a / b, espera_media = b / (a - 1)), 4)

# ---- Soluciones · Ejercicio 3 ----
pred_dens <- function(y) a * b^a / (b + y)^(a + 1)
round(c(formula = (b / (b + 20))^a, integrando = integrate(pred_dens, 20, Inf)$value,
        con_exponencial = exp(-20 * a / b)), 3)

# ---- Soluciones · Bonus ----
round(c(n = length(espera), tau = sum(espera), media = length(espera) / sum(espera)), 4)
round(qgamma(c(0.025, 0.975), length(espera), sum(espera)), 4)

# ---- ¿Qué falla aquí? · Fragmento 1: la posteriori con Jeffreys ----
n <- 20; s <- 46
a <- s + 0.5; b <- n + 0.5
round(c(a = a, b = b, media = a / b), 3)

# ---- ¿Qué falla aquí? · Fragmento 2: el intervalo creíble ----
round(qgamma(c(0.025, 0.975), 46.5, scale = 20), 3)

# ---- ¿Qué falla aquí? · Fragmento 3: la predicción del grupo de clase ----
round(c(P_mas_de_20 = 1 - ppois(20, 15.556), prob_mal = 1 - pnbinom(20, 105, 1 / 7.75)), 3)

# ---- Pruébalo en el entorno de R ----
n <- 20; s <- 46; lambda0 <- 2        # prueba s <- 60 (media 3) o n <- 200; s <- 460
a <- 2; b <- 1                        # priori bajo H1: Gamma(a, b); prueba a <- 20; b <- 10
log_f0 <- s * log(lambda0) - n * lambda0
log_m1 <- a * log(b) - lgamma(a) + lgamma(a + s) - (a + s) * log(b + n)
B01 <- exp(log_f0 - log_m1)
round(c(B01 = B01, p0 = B01 / (1 + B01)), 3)
curve(dgamma(x, a + s, b + n), 0, 5, lwd = 2, xlab = "lambda", ylab = "posteriori bajo H1")
abline(v = lambda0, lty = 2)

# ---- Para tu script ----
# ---- Bayes para datos de conteo (Poisson-Gamma) ----
priori_gamma_moda <- function(m, mo) { b <- 1 / (m - mo); c(alfa = m * b, beta = b) }    # media y moda
priori_gamma_desv <- function(m, d) c(alfa = m^2 / d^2, beta = m / d^2)                 # media y desviación típica
hpd_gamma <- function(a, b, nivel = 0.95) {
  largo <- function(p) qgamma(p + nivel, a, b) - qgamma(p, a, b)
  p <- optimize(largo, c(0, 1 - nivel))$minimum
  qgamma(c(p, p + nivel), a, b)
}
bayes_gamma <- function(alfa0, beta0, n, s, nivel = 0.95) {     # Jeffreys: alfa0 = 0.5, beta0 = 0; plana: 1 y 0
  a <- alfa0 + s; b <- beta0 + n; cola <- (1 - nivel) / 2
  list(posteriori = c(alfa = a, beta = b), emv = s / n, media = a / b, mediana = qgamma(0.5, a, b),
       moda = if (a >= 1) (a - 1) / b else NA, creible = qgamma(c(cola, 1 - cola), a, b), hpd = hpd_gamma(a, b, nivel))
}
pred_nbin <- function(a, b, y, m = 1) dnbinom(y, a, b / (b + m))       # predictiva del total de m observaciones
contraste_gamma <- function(lambda0, alfa0, beta0, a, b) {             # H0: lambda <= lambda0 (priori propia)
  pi0 <- pgamma(lambda0, alfa0, beta0); p0 <- pgamma(lambda0, a, b)
  c(pi0 = pi0, p0 = p0, p1 = 1 - p0, B01 = (p0 / (1 - p0)) / (pi0 / (1 - pi0)))
}
contraste_simple_pois <- function(l0, l1, n, s, pi0 = 0.5) {           # H0: lambda = l0; H1: lambda = l1
  B01 <- exp(s * log(l0 / l1) - n * (l0 - l1))
  p0 <- pi0 * B01 / (pi0 * B01 + 1 - pi0)
  c(p0 = p0, p1 = 1 - p0, B01 = B01)
}
contraste_puntual_pois <- function(l0, n, s, a, b, pi0 = 0.5) {        # H0: lambda = l0; H1: lambda != l0, Gamma(a, b)
  B01 <- exp(s * log(l0) - n * l0 - (a * log(b) - lgamma(a) + lgamma(a + s) - (a + s) * log(b + n)))
  p0 <- pi0 * B01 / (pi0 * B01 + 1 - pi0)
  c(p0 = p0, p1 = 1 - p0, B01 = B01)
}
dos_tasas <- function(a1, b1, a2, b2, N = 100000, semilla = 2027) {
  set.seed(semilla)
  l1 <- rgamma(N, a1, b1); l2 <- rgamma(N, a2, b2)
  c(media_dif = mean(l1 - l2), quantile(l1 - l2, c(0.025, 0.975)), prob_pos = mean(l1 > l2), quantile(l1 / l2, c(0.025, 0.975)))
}
bayes_exp <- function(alfa0, beta0, tiempos) {                         # tiempos exponenciales de tasa mu
  a <- alfa0 + length(tiempos); b <- beta0 + sum(tiempos)
  c(alfa = a, beta = b, media_tasa = a / b, espera_media = b / (a - 1))
}

# ---- Uso ----
round(priori_gamma_desv(12, 4), 3)
round(unlist(bayes_gamma(0.5, 0, n = 20, s = 46)), 3)
round(pred_nbin(105, 6.75, 15), 3)
round(contraste_puntual_pois(2, 20, 46, 2, 1), 3)
round(dos_tasas(31, 11, 17, 11), 3)
round(bayes_exp(1, 10, c(12, 4, 25, 9, 16, 3, 18)), 4)
