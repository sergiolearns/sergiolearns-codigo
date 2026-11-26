# Código de: sergiolearns.com/inferencia-bayesiana-datos-binarios-demostraciones/

# ---- Demostración 1: el estimador de máxima verosimilitud de θ · Compruébalo con R ----
n <- 20; s <- 8
logveros <- function(theta) s * log(theta) + (n - s) * log(1 - theta)
optimize(logveros, c(0, 1), maximum = TRUE)$maximum     # el máximo, buscado numéricamente
derivada <- function(theta) s / theta - (n - s) / (1 - theta)
round(c(derivada(0.3), derivada(0.4), derivada(0.5)), 3) # positiva, cero, negativa

# ---- Demostración 2: la Beta es conjugada de la binomial · Compruébalo con R ----
alfa0 <- 3; beta0 <- 9; n <- 20; s <- 8
numerador <- function(theta) theta^s * (1 - theta)^(n - s) * dbeta(theta, alfa0, beta0)
constante <- integrate(numerador, 0, 1)$value
theta <- c(0.2, 0.3, 0.4, 0.5)
round(rbind(a_lo_bruto = numerador(theta) / constante,
            beta_11_21 = dbeta(theta, alfa0 + s, beta0 + n - s)), 3)

# ---- Demostración 3: la media a posteriori es un promedio ponderado · Compruébalo con R ----
w <- (alfa0 + beta0) / (alfa0 + beta0 + n)
round(c(peso_priori = w, peso_datos = 1 - w,
        mezcla = w * alfa0 / (alfa0 + beta0) + (1 - w) * s / n,
        media_post = (alfa0 + s) / (alfa0 + beta0 + n)), 3)

# ---- Demostración 4: con pérdida cuadrática, el estimador es la media · Compruébalo con R ----
alfa1 <- 11; beta1 <- 21
perdida2 <- function(d) integrate(function(th) (th - d)^2 * dbeta(th, alfa1, beta1), 0, 1)$value
optimize(perdida2, c(0, 1))$minimum                        # dónde está el mínimo
round(c(minimo = perdida2(alfa1 / (alfa1 + beta1)),
        varianza = alfa1 * beta1 / ((alfa1 + beta1)^2 * (alfa1 + beta1 + 1)),
        en_emv = perdida2(0.4)), 5)

# ---- Demostración 5: con pérdida absoluta, el estimador es la mediana · Compruébalo con R ----
perdida1 <- function(d) integrate(function(th) abs(th - d) * dbeta(th, alfa1, beta1), 0, 1)$value
round(c(minimo_en = optimize(perdida1, c(0, 1))$minimum,
        mediana = qbeta(0.5, alfa1, beta1),
        acumulada_ahi = pbeta(qbeta(0.5, alfa1, beta1), alfa1, beta1)), 3)

# ---- Demostración 6: la predictiva Beta-Binomial · Compruébalo con R ----
m <- 6; y <- 0:m
formula <- choose(m, y) * beta(alfa1 + y, beta1 + m - y) / beta(alfa1, beta1)
integral <- sapply(y, function(k) integrate(function(th) dbinom(k, m, th) * dbeta(th, alfa1, beta1), 0, 1)$value)
set.seed(2027)
sim <- rbinom(100000, m, rbeta(100000, alfa1, beta1))
round(rbind(formula, integral, simulada = as.numeric(table(factor(sim, levels = y))) / 100000), 3)

# ---- Demostración 7: la priori de Jeffreys para datos Bernoulli · Compruébalo con R ----
set.seed(2027)
th <- 0.3
x <- rbinom(200000, 1, th)
score <- x / th - (1 - x) / (1 - th)
round(c(var_score = var(score), formula = 1 / (th * (1 - th))), 3)
prioris <- rbind(entrenador = c(3, 9), uniforme = c(1, 1), jeffreys = c(0.5, 0.5))
post <- cbind(alfa1 = prioris[, 1] + s, beta1 = prioris[, 2] + n - s)
round(cbind(post, media = post[, 1] / rowSums(post)), 3)

# ---- Pruébalo en el entorno de R ----
alfa0 <- 3; beta0 <- 9; n <- 20; s <- 8          # cambia la priori o los datos
alfa1 <- alfa0 + s; beta1 <- beta0 + n - s
num <- function(th) th^s * (1 - th)^(n - s) * dbeta(th, alfa0, beta0)
k <- integrate(num, 0, 1)$value
curve(num(x) / k, 0, 1, lwd = 6, col = "grey80", xlab = "theta", ylab = "posteriori")
curve(dbeta(x, alfa1, beta1), add = TRUE, lwd = 2)                      # encima, la Beta
d <- seq(0.05, 0.95, by = 0.01)
p2 <- sapply(d, function(z) integrate(function(th) (th - z)^2 * dbeta(th, alfa1, beta1), 0, 1)$value)
p1 <- sapply(d, function(z) integrate(function(th) abs(th - z) * dbeta(th, alfa1, beta1), 0, 1)$value)
c(media = d[which.min(p2)], mediana = d[which.min(p1)])
