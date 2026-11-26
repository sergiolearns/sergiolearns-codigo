# Código de: sergiolearns.com/inferencia-bayesiana-datos-de-conteo/

# ---- Las salidas del Tasarte ----
x <- c(5, 2, 4, 6, 3, 4, 1, 5, 4, 3, 6, 5)
n <- length(x); s <- sum(x)
round(c(n = n, s = s, media = mean(x), varianza = var(x)), 3)

# ---- El modelo de Poisson y su verosimilitud ----
observadas <- table(factor(x, levels = 0:8))
esperadas <- round(n * dpois(0:8, mean(x)), 1)
rbind(observadas, esperadas)
barplot(rbind(observadas, esperadas), beside = TRUE, xlab = "avistamientos por salida", ylab = "salidas")

# ---- La priori: la distribución Gamma · Sin información: la plana y la de Jeffreys ----
alfa0 <- 6; beta0 <- 2                              # priori de la bióloga
round(c(media = alfa0 / beta0, moda = (alfa0 - 1) / beta0, desv = sqrt(alfa0) / beta0), 3)
round(qgamma(c(0.025, 0.975), alfa0, beta0), 3)     # dónde está lambda con probabilidad 0,95

# ---- La posteriori: la conjugación Poisson-Gamma ----
alfa1 <- alfa0 + s; beta1 <- beta0 + n
c(alfa1 = alfa1, beta1 = beta1)
curve(dgamma(x, alfa1, beta1), from = 0, to = 8, xlab = "lambda", ylab = "densidad")   # posteriori
curve(dgamma(x, alfa0, beta0), add = TRUE, lty = 2)                                    # priori
curve(dgamma(x, s + 1, n), add = TRUE, lty = 3)                                        # verosimilitud, a escala

# ---- Estimación e intervalo creíble ----
hpd <- function(a, b, nivel = 0.95) {
  largo <- function(p) qgamma(p + nivel, a, b) - qgamma(p, a, b)
  p <- optimize(largo, c(0, 1 - nivel))$minimum
  qgamma(c(p, p + nivel), a, b)
}
round(c(emv = s / n, media = alfa1 / beta1, mediana = qgamma(0.5, alfa1, beta1), moda = (alfa1 - 1) / beta1), 3)
colas <- qgamma(c(0.025, 0.975), alfa1, beta1); h <- hpd(alfa1, beta1)
round(rbind(colas_iguales = c(colas, largo = diff(colas)), hpd = c(h, largo = diff(h))), 3)

# ---- La predictiva: la binomial negativa ----
y <- 0:8
pred <- dnbinom(y, alfa1, beta1 / (beta1 + 1))
round(rbind(y = y, predictiva = pred, poisson = dpois(y, alfa1 / beta1)), 3)
round(c(media = alfa1 / beta1, varianza = alfa1 / beta1 * (1 + 1 / beta1),
        ninguno = pred[1], mas_de_5 = 1 - pnbinom(5, alfa1, beta1 / (beta1 + 1))), 3)
plot(y, pred, type = "h", lwd = 3, xlab = "avistamientos en la próxima salida", ylab = "predictiva")

# ---- El contraste bayesiano ----
lambda0 <- 3
pi0 <- pgamma(lambda0, alfa0, beta0); p0 <- pgamma(lambda0, alfa1, beta1)
B01 <- (p0 / (1 - p0)) / (pi0 / (1 - pi0))
round(c(pi0 = pi0, pi1 = 1 - pi0, p0 = p0, p1 = 1 - p0, B01 = B01, B10 = 1 / B01), 4)

# ---- El contraste bayesiano · Cómo se lee ----
f0 <- lambda0^s * exp(-n * lambda0)                                   # verosimilitud en lambda0 = 3
m1 <- beta0^alfa0 / gamma(alfa0) * gamma(alfa0 + s) / (beta0 + n)^(alfa0 + s)   # verosimilitud promediada bajo H1
q0 <- 0.5 * f0 / (0.5 * f0 + 0.5 * m1)
round(c(p0 = q0, p1 = 1 - q0, B01 = f0 / m1), 3)

# ---- Dos barcos: comparar dos tasas ----
set.seed(2027)
N <- 100000
lambdaA <- rgamma(N, 0.5 + 48, 12)       # Tasarte: 48 avistamientos en 12 salidas
lambdaB <- rgamma(N, 0.5 + 30, 10)       # Guayedra: 30 avistamientos en 10 salidas
delta <- lambdaA - lambdaB
cociente <- lambdaA / lambdaB
round(c(media = mean(delta), quantile(delta, c(0.025, 0.975)), prob_A_mayor = mean(delta > 0)), 3)
round(c(media = mean(cociente), quantile(cociente, c(0.025, 0.975))), 3)
hist(delta, breaks = 40, freq = FALSE, main = "", xlab = "delta = lambdaA - lambdaB")
abline(v = 0, lty = 2)

# ---- Tiempos de espera: el modelo exponencial ----
espera <- c(0.4, 1.1, 0.2, 0.7, 0.3, 0.9, 0.5, 0.2)      # horas hasta el primer avistamiento
a <- 2 + length(espera); b <- 1 + sum(espera)
round(c(a = a, b = b, emv = length(espera) / sum(espera), media_tasa = a / b,
        espera_media = b / (a - 1)), 3)
round(qgamma(c(0.025, 0.975), a, b), 3)

# ---- Pruébalo en el entorno de R ----
alfa0 <- 6; beta0 <- 2             # priori; prueba 0.5 y 0 (Jeffreys) o 1 y 0 (plana)
n <- 12; s <- 48                   # datos; prueba n <- 120; s <- 480
alfa1 <- alfa0 + s; beta1 <- beta0 + n
curve(dgamma(x, alfa1, beta1), 0, 8, lwd = 2, xlab = "lambda", ylab = "densidad")
if (beta0 > 0) curve(dgamma(x, alfa0, beta0), add = TRUE, lty = 2)
abline(v = s / n, lty = 3)
round(c(media = alfa1 / beta1, moda = (alfa1 - 1) / beta1), 3)
round(qgamma(c(0.025, 0.975), alfa1, beta1), 3)
round(dnbinom(0:8, alfa1, beta1 / (beta1 + 1)), 3)
