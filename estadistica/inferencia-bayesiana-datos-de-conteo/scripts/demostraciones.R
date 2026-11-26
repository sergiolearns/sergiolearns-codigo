# Código de: sergiolearns.com/inferencia-bayesiana-datos-de-conteo-demostraciones/

# ---- Demostración 1: el estimador de máxima verosimilitud de λ · Compruébalo con R ----
x <- c(5, 2, 4, 6, 3, 4, 1, 5, 4, 3, 6, 5)
n <- length(x); s <- sum(x)
logveros <- function(lambda) sum(dpois(x, lambda, log = TRUE))     # con los factoriales y todo
optimize(logveros, c(0.1, 10), maximum = TRUE)$maximum
derivada <- function(lambda) s / lambda - n
round(c(derivada(3), derivada(4), derivada(5)), 3)                 # positiva, cero, negativa

# ---- Demostración 2: la Gamma es conjugada de la Poisson · Compruébalo con R ----
alfa0 <- 6; beta0 <- 2
numerador <- function(l) sapply(l, function(z) prod(dpois(x, z))) * dgamma(l, alfa0, beta0)
constante <- integrate(numerador, 0, 20, rel.tol = 1e-10)$value       # más allá de 20 es prácticamente 0
lambda <- c(3, 3.5, 4, 4.5)
round(rbind(a_lo_bruto = numerador(lambda) / constante,
            gamma_54_14 = dgamma(lambda, alfa0 + s, beta0 + n)), 3)

# ---- Demostración 3: la media a posteriori es un promedio ponderado · Compruébalo con R ----
w <- beta0 / (beta0 + n)
round(c(peso_priori = w, peso_datos = 1 - w,
        mezcla = w * alfa0 / beta0 + (1 - w) * mean(x),
        media_post = (alfa0 + s) / (beta0 + n)), 3)

# ---- Demostración 4: la priori de Jeffreys para la Poisson · Compruébalo con R ----
set.seed(2027)
l <- 4
z <- rpois(200000, l)
score <- z / l - 1
round(c(var_score = var(score), formula = 1 / l), 3)
post <- rbind(biologa = c(6 + s, 2 + n), jeffreys = c(0.5 + s, n), plana = c(1 + s, n))
round(cbind(alfa1 = post[, 1], beta1 = post[, 2], media = post[, 1] / post[, 2], moda = (post[, 1] - 1) / post[, 2]), 3)

# ---- Demostración 5: la predictiva es una binomial negativa · Compruébalo con R ----
alfa1 <- 54; beta1 <- 14; y <- 0:6
formula <- gamma(alfa1 + y) / (gamma(alfa1) * factorial(y)) * (beta1 / (beta1 + 1))^alfa1 * (1 / (beta1 + 1))^y
integral <- sapply(y, function(k) integrate(function(l) dpois(k, l) * dgamma(l, alfa1, beta1), 0, Inf)$value)
set.seed(2027)
sim <- rpois(100000, rgamma(100000, alfa1, beta1))
round(rbind(formula, dnbinom = dnbinom(y, alfa1, beta1 / (beta1 + 1)), integral,
            simulada = as.numeric(table(factor(sim, levels = y))) / 100000), 3)
round(c(media_sim = mean(sim), var_sim = var(sim)), 3)

# ---- Demostración 6: la Gamma también es conjugada de la exponencial · Compruébalo con R ----
espera <- c(0.4, 1.1, 0.2, 0.7, 0.3, 0.9, 0.5, 0.2)
a <- 2 + length(espera); b <- 1 + sum(espera)
num <- function(l) sapply(l, function(z) prod(dexp(espera, z))) * dgamma(l, 2, 1)
k <- integrate(num, 0, Inf)$value
l <- c(1, 2, 3)
round(rbind(a_lo_bruto = num(l) / k, gamma_10_5.3 = dgamma(l, a, b)), 3)
set.seed(2027)
round(c(formula = b / (a - 1), simulada = mean(1 / rgamma(100000, a, b)), uno_entre_media = b / a), 3)

# ---- Pruébalo en el entorno de R ----
alfa1 <- 54; beta1 <- 14              # prueba alfa1 <- 8; beta1 <- 2 (pocos datos, misma media 4)
set.seed(1)
lambdas <- rgamma(6, alfa1, beta1)    # seis tasas posibles, sacadas de la posteriori
round(lambdas, 2)
y <- 0:12
plot(y, dnbinom(y, alfa1, beta1 / (beta1 + 1)), type = "h", lwd = 6, col = "grey70", ylab = "probabilidad")
for (l in lambdas) lines(y, dpois(y, l), lty = 2)
points(y, dnbinom(y, alfa1, beta1 / (beta1 + 1)), pch = 19)
c(media = alfa1 / beta1, varianza = alfa1 / beta1 * (1 + 1 / beta1))
