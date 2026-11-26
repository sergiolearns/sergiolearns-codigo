# Código de: sergiolearns.com/inferencia-bayesiana-datos-binarios-ejercicios/

# ---- Cómo usar este artículo ----
load("tiros.rdata")     # crea el data frame «tiros»
str(tiros)

# ---- Bonus (4 puntos) ----
fallos <- c(0, 1, 0, 0, 2, 0, 1, 0)

# ---- Soluciones · Ejercicio 1 ----
load("tiros.rdata")
x <- tiros$canasta
n <- length(x); s <- sum(x)
round(c(n = n, s = s, emv = s / n), 3)

# ---- Soluciones · Ejercicio 1 ----
alfa0 <- 7; beta0 <- 3
alfa1 <- alfa0 + s; beta1 <- beta0 + n - s
round(c(alfa1 = alfa1, beta1 = beta1, media = alfa1 / (alfa1 + beta1),
        moda = (alfa1 - 1) / (alfa1 + beta1 - 2)), 3)

# ---- Soluciones · Ejercicio 1 ----
emv <- s / n
ic <- emv + c(-1, 1) * qnorm(0.975) * sqrt(emv * (1 - emv) / n)
icb <- qbeta(c(0.025, 0.975), alfa1, beta1)
round(rbind(confianza = c(ic, largo = diff(ic)), creible = c(icb, largo = diff(icb))), 3)

# ---- Soluciones · Ejercicio 1 ----
m <- 4; y <- 0:m
pred <- choose(m, y) * beta(alfa1 + y, beta1 + m - y) / beta(alfa1, beta1)
round(rbind(y, pred, acumulada = cumsum(pred)), 3)
plot(y, pred, type = "h", lwd = 3, xlab = "canastas en 4 tiros", ylab = "predictiva")

# ---- Soluciones · Ejercicio 2 ----
n <- 40; s <- 27
a <- 0.5 + s; b <- 0.5 + n - s
hpd <- function(a, b, nivel = 0.95) {
  largo <- function(p) qbeta(p + nivel, a, b) - qbeta(p, a, b)
  p <- optimize(largo, c(0, 1 - nivel))$minimum
  qbeta(c(p, p + nivel), a, b)
}
round(c(a = a, b = b, mediana = qbeta(0.5, a, b)), 3)
colas <- qbeta(c(0.025, 0.975), a, b); h <- hpd(a, b)
round(rbind(colas_iguales = c(colas, largo = diff(colas)), hpd = c(h, largo = diff(h))), 4)

# ---- Soluciones · Ejercicio 2 ----
pi0 <- pbeta(0.6, 0.5, 0.5); p0 <- pbeta(0.6, a, b)
B01 <- (p0 / (1 - p0)) / (pi0 / (1 - pi0))
round(c(pi0 = pi0, pi1 = 1 - pi0, p0 = p0, p1 = 1 - p0, B01 = B01, B10 = 1 / B01), 3)

# ---- Soluciones · Ejercicio 2 ----
f0 <- dbinom(s, n, 0.6); f1 <- dbinom(s, n, 0.75)
q0 <- 0.7 * f0 / (0.7 * f0 + 0.3 * f1)
round(c(f0 = f0, f1 = f1, B01 = f0 / f1, p0 = q0, p1 = 1 - q0, cociente_post = q0 / (1 - q0)), 3)

# ---- Soluciones · Ejercicio 3 ----
load("tiros.rdata")
tabla <- table(tiros$estado, tiros$canasta)
tabla

# ---- Soluciones · Ejercicio 3 ----
set.seed(2027)
N <- 100000
thetaD <- rbeta(N, 1 + 15, 1 + 5)
thetaC <- rbeta(N, 1 + 11, 1 + 9)
delta <- thetaD - thetaC
round(c(media = mean(delta), quantile(delta, c(0.025, 0.975)), prob_pos = mean(delta > 0)), 3)
hist(delta, breaks = 40, freq = FALSE, main = "", xlab = "delta")
abline(v = 0, lty = 2)

# ---- Soluciones · Ejercicio 3 ----
pred_al_menos <- function(a, b, m, k) { y <- k:m; sum(choose(m, y) * beta(a + y, b + m - y) / beta(a, b)) }
round(c(descansada = pred_al_menos(16, 6, 5, 4), cansada = pred_al_menos(12, 10, 5, 4)), 3)

# ---- Soluciones · Bonus ----
fallos <- c(0, 1, 0, 0, 2, 0, 1, 0)
n <- length(fallos); tt <- sum(fallos)
a <- 1 + n; b <- 1 + tt
round(c(n = n, t = tt, a = a, b = b, media = a / (a + b)), 3)
round(qbeta(c(0.025, 0.975), a, b), 3)

# ---- ¿Qué falla aquí? · Fragmento 1: la posteriori de Dácil ----
n <- 40; s <- 26
alfa1 <- 7 + s
beta1 <- 3 + n
round(c(alfa1 = alfa1, beta1 = beta1, media = alfa1 / (alfa1 + beta1)), 3)

# ---- ¿Qué falla aquí? · Fragmento 2: el intervalo creíble ----
round(pbeta(c(0.025, 0.975), 33, 17), 3)

# ---- ¿Qué falla aquí? · Fragmento 3: la predicción de los 4 tiros ----
y <- 0:4
round(dbinom(y, 4, 0.66), 3)

# ---- Pruébalo en el entorno de R ----
a <- 33; b <- 17            # posteriori de Dácil; prueba a <- 5; b <- 3 (pocos datos)
m <- 4; y <- 0:m
predictiva <- choose(m, y) * beta(a + y, b + m - y) / beta(a, b)
binomial <- dbinom(y, m, a / (a + b))
round(rbind(y, predictiva, binomial), 3)
barplot(rbind(predictiva, binomial), beside = TRUE, names.arg = y, legend.text = TRUE)
c(suma = sum(predictiva), media = sum(y * predictiva), m_por_media = m * a / (a + b))

# ---- Para tu script ----
# ---- Bayes para datos binarios (Beta-Binomial) ----
priori_media_moda <- function(m, mo) {            # Beta con esa media y esa moda
  alfa <- m * (1 - 2 * mo) / (m - mo)
  c(alfa = alfa, beta = alfa * (1 - m) / m)
}
priori_media_desv <- function(m, d) {             # Beta con esa media y esa desviación típica
  k <- m * (1 - m) / d^2 - 1
  c(alfa = m * k, beta = (1 - m) * k)
}
hpd_beta <- function(a, b, nivel = 0.95) {        # intervalo creíble más corto
  largo <- function(p) qbeta(p + nivel, a, b) - qbeta(p, a, b)
  p <- optimize(largo, c(0, 1 - nivel))$minimum
  qbeta(c(p, p + nivel), a, b)
}
bayes_beta <- function(alfa0, beta0, n, s, nivel = 0.95) {
  a <- alfa0 + s; b <- beta0 + n - s
  cola <- (1 - nivel) / 2
  list(posteriori = c(alfa = a, beta = b), emv = s / n,
       media = a / (a + b), mediana = qbeta(0.5, a, b),
       moda = if (a > 1 && b > 1) (a - 1) / (a + b - 2) else NA,
       creible = qbeta(c(cola, 1 - cola), a, b), hpd = hpd_beta(a, b, nivel),
       peso_priori = (alfa0 + beta0) / (alfa0 + beta0 + n))
}
pred_betabin <- function(a, b, m) {               # predictiva de m pruebas futuras
  y <- 0:m
  data.frame(y, pred = choose(m, y) * beta(a + y, b + m - y) / beta(a, b))
}
contraste_beta <- function(theta0, alfa0, beta0, a, b) {   # H0: theta <= theta0
  pi0 <- pbeta(theta0, alfa0, beta0); p0 <- pbeta(theta0, a, b)
  c(pi0 = pi0, p0 = p0, p1 = 1 - p0, B01 = (p0 / (1 - p0)) / (pi0 / (1 - pi0)))
}
contraste_simple <- function(theta0, theta1, n, s, pi0 = 0.5) {   # H0: theta = theta0; H1: theta = theta1
  f0 <- dbinom(s, n, theta0); f1 <- dbinom(s, n, theta1)
  p0 <- pi0 * f0 / (pi0 * f0 + (1 - pi0) * f1)
  c(p0 = p0, p1 = 1 - p0, B01 = f0 / f1)
}
dos_proporciones <- function(a1, b1, a2, b2, N = 100000, semilla = 2027) {
  set.seed(semilla)
  delta <- rbeta(N, a1, b1) - rbeta(N, a2, b2)
  c(media = mean(delta), quantile(delta, c(0.025, 0.975)), prob_pos = mean(delta > 0))
}

# ---- Uso ----
round(priori_media_moda(0.7, 0.75), 3)
r <- bayes_beta(7, 3, n = 40, s = 26)
round(unlist(r), 3)
round(pred_betabin(33, 17, 4)$pred, 3)
round(contraste_beta(0.6, 7, 3, 33, 17), 3)
round(dos_proporciones(16, 6, 12, 10), 3)
