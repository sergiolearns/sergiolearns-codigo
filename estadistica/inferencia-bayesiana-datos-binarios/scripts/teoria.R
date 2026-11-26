# Código de: sergiolearns.com/inferencia-bayesiana-datos-binarios/

# ---- Los penaltis de Nayra ----
x <- c(0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 1)
n <- length(x); s <- sum(x)
c(n = n, s = s, proporcion = s / n)

# ---- La verosimilitud y el estimador de máxima verosimilitud ----
veros <- function(theta) theta^s * (1 - theta)^(n - s)
curve(veros, from = 0, to = 1, xlab = "theta", ylab = "verosimilitud")
emv <- optimize(veros, c(0, 1), maximum = TRUE)$maximum
round(emv, 3)
c(en_emv = veros(emv), en_025 = veros(0.25))
round(veros(emv) / veros(0.25), 3)

# ---- Elegir la priori · Sin información: la priori de Jeffreys ----
alfa0 <- 3; beta0 <- 9                          # priori del entrenador
round(c(media = alfa0 / (alfa0 + beta0),
        moda = (alfa0 - 1) / (alfa0 + beta0 - 2),
        desv = sqrt(alfa0 * beta0 / ((alfa0 + beta0)^2 * (alfa0 + beta0 + 1)))), 3)
round(qbeta(c(0.025, 0.975), alfa0, beta0), 3)  # dónde está theta con probabilidad 0,95

# ---- La posteriori: la conjugación Beta-Binomial ----
alfa1 <- alfa0 + s; beta1 <- beta0 + n - s
c(alfa1 = alfa1, beta1 = beta1)
curve(dbeta(x, alfa1, beta1), from = 0, to = 1, xlab = "theta", ylab = "densidad")   # posteriori
curve(dbeta(x, alfa0, beta0), add = TRUE, lty = 2)                                   # priori
curve(dbeta(x, s + 1, n - s + 1), add = TRUE, lty = 3)                               # verosimilitud, a escala

# ---- Estimación puntual: una pérdida, un estimador ----
media <- alfa1 / (alfa1 + beta1)
mediana <- qbeta(0.5, alfa1, beta1)
moda <- (alfa1 - 1) / (alfa1 + beta1 - 2)
round(c(emv = s / n, media = media, mediana = mediana, moda = moda), 3)

# ---- El intervalo creíble: colas iguales y HPD ----
ic_colas <- qbeta(c(0.025, 0.975), alfa1, beta1)
hpd <- function(a, b, nivel = 0.95) {
  largo <- function(p) qbeta(p + nivel, a, b) - qbeta(p, a, b)   # largo del tramo que empieza en el cuantil p
  p <- optimize(largo, c(0, 1 - nivel))$minimum                  # el p que lo hace más corto
  qbeta(c(p, p + nivel), a, b)
}
ic_hpd <- hpd(alfa1, beta1)
round(rbind(colas_iguales = c(ic_colas, largo = diff(ic_colas)),
            hpd = c(ic_hpd, largo = diff(ic_hpd))), 3)

# ---- La predictiva: qué pasará en los próximos penaltis ----
m <- 6; y <- 0:m
pred <- choose(m, y) * beta(alfa1 + y, beta1 + m - y) / beta(alfa1, beta1)
round(rbind(y = y, predictiva = pred, acumulada = cumsum(pred)), 3)
round(c(suma = sum(pred), media = sum(y * pred), al_menos_3 = sum(pred[y >= 3])), 3)
plot(y, pred, type = "h", lwd = 3, xlab = "paradas en 6 penaltis", ylab = "predictiva")

# ---- El contraste bayesiano: la probabilidad de una hipótesis ----
theta0 <- 0.25
pi0 <- pbeta(theta0, alfa0, beta0); pi1 <- 1 - pi0     # a priori
p0 <- pbeta(theta0, alfa1, beta1);  p1 <- 1 - p0       # a posteriori
B01 <- (p0 / p1) / (pi0 / pi1)
round(c(pi0 = pi0, pi1 = pi1, p0 = p0, p1 = p1, B01 = B01, B10 = 1 / B01), 3)

# ---- Dos proporciones: simular dos betas ----
set.seed(2027)
N <- 100000
thetaA <- rbeta(N, 1 + 14, 1 + 6)      # Airam: 14 goles, 6 fallos
thetaB <- rbeta(N, 1 + 9, 1 + 9)       # Yeray: 9 goles, 9 fallos
delta <- thetaA - thetaB
round(c(media = mean(delta), quantile(delta, c(0.025, 0.975)), prob_A_mejor = mean(delta > 0)), 3)
hist(delta, breaks = 40, freq = FALSE, main = "", xlab = "delta = thetaA - thetaB")
abline(v = 0, lty = 2)

# ---- Pruébalo en el entorno de R ----
alfa0 <- 3; beta0 <- 9            # priori: prueba 1 y 1 (uniforme) o 0.5 y 0.5 (Jeffreys)
n <- 20; s <- 8                   # datos: prueba n <- 200; s <- 80
alfa1 <- alfa0 + s; beta1 <- beta0 + n - s
curve(dbeta(x, alfa1, beta1), 0, 1, lwd = 2, xlab = "theta", ylab = "densidad")
curve(dbeta(x, alfa0, beta0), add = TRUE, lty = 2)
abline(v = s / n, lty = 3)
round(c(media = alfa1 / (alfa1 + beta1), mediana = qbeta(0.5, alfa1, beta1)), 3)
round(qbeta(c(0.025, 0.975), alfa1, beta1), 3)
round(1 - pbeta(0.25, alfa1, beta1), 3)
