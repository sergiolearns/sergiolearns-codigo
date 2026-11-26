# Programa 2: contrastar y predecir, con priori y sin ella
# sergiolearns.com/inferencia-bayesiana-datos-normales-practica-con-r/ (ME2, tema 5)

avenida <- c(28, 31, 26, 30, 27, 33, 29, 25, 30, 28, 32, 29)
n <- length(avenida); xbar <- mean(avenida)
sigma2 <- 9; mu0 <- 26; sigma02 <- 4                  # varianza conocida y priori del mapa
w <- sigma2 / (sigma2 + n * sigma02)
mu1 <- w * mu0 + (1 - w) * xbar; sigma12 <- w * sigma02

# (a) Unilateral: H0: mu <= 27 frente a H1: mu > 27
corte <- 27
pi0 <- pnorm(corte, mu0, sqrt(sigma02))               # área de la PRIORI a la izquierda
p0 <- pnorm(corte, mu1, sqrt(sigma12))                # área de la POSTERIORI a la izquierda
unilateral <- c(pi0, 1 - pi0, pi0 / (1 - pi0), p0, 1 - p0, p0 / (1 - p0), (p0 / (1 - p0)) / (pi0 / (1 - pi0)))
names(unilateral) <- c("pri.H0", "pri.H1", "coc.pri", "post.H0", "post.H1", "coc.post", "B01")
round(unilateral, 3)

# (b) Bilateral: H0: mu = 27 frente a H1: mu != 27, con P(H0) = 1/2 a priori
m0 <- exp(-0.5 * n * (corte - xbar)^2 / sigma2)                       # núcleo de los datos si mu = 27
m1 <- sqrt(sigma2 / (sigma2 + n * sigma02)) *
      exp(-0.5 * n * (mu0 - xbar)^2 / (sigma2 + n * sigma02))         # núcleo promediado con la priori
bilateral <- c(post.H0 = m0 / (m0 + m1), post.H1 = m1 / (m0 + m1), B01 = m0 / m1)
round(bilateral, 3)
round(qnorm(c(0.005, 0.995), mu1, sqrt(sigma12)), 3)                  # la regla del intervalo, al 99 %

# (c) Predicción de la media de los próximos 5 trayectos
m <- 5
round(qnorm(c(0.025, 0.975), mu1, sqrt(sigma12 + sigma2 / m)), 3)     # con la priori del mapa
round(qnorm(c(0.025, 0.975), xbar, sqrt(sigma2 / n + sigma2 / m)), 3) # con priori plana
