# Programa 3: contrastes y los zurdos
# sergiolearns.com/inferencia-bayesiana-datos-binarios-practica/

load("penaltis.rdata")
n <- nrow(penaltis); s <- sum(penaltis$parado)

# --- 1. Hipótesis simples: H0: theta = 0,25 frente a H1: theta = 0,40 ---
pi0 <- 0.5; pi1 <- 0.5                               # sin preferencia a priori
f0 <- dbinom(s, n, 0.25); f1 <- dbinom(s, n, 0.40)   # verosimilitud de los datos con cada valor
p0 <- pi0 * f0 / (pi0 * f0 + pi1 * f1); p1 <- 1 - p0
round(c(f0 = f0, f1 = f1, p0 = p0, p1 = p1, B01 = f0 / f1, B10 = f1 / f0), 3)

# --- 2. Contraste unilateral: H0: theta <= 0,25 frente a H1: theta > 0,25 ---
alfa0 <- 3; beta0 <- 9; alfa1 <- alfa0 + s; beta1 <- beta0 + n - s
q0 <- pbeta(0.25, alfa0, beta0)                      # P(H0) a priori
r0 <- pbeta(0.25, alfa1, beta1)                      # P(H0) a posteriori
round(c(priori_H0 = q0, post_H0 = r0, post_H1 = 1 - r0, B01 = (r0 / (1 - r0)) / (q0 / (1 - q0))), 4)

# --- 3. Diestros y zurdos: la tabla ---
tabla <- table(penaltis$pie, penaltis$parado)
tabla
sD <- tabla["derecho", "1"];   fD <- tabla["derecho", "0"]      # paradas y goles de diestros
sI <- tabla["izquierdo", "1"]; fI <- tabla["izquierdo", "0"]    # paradas y goles de zurdos

# --- 4. Dos posterioris (priori uniforme en las dos) y su diferencia, simulada ---
set.seed(2027)
N <- 100000
thetaD <- rbeta(N, 1 + sD, 1 + fD)
thetaI <- rbeta(N, 1 + sI, 1 + fI)
delta <- thetaD - thetaI
round(c(media_D = mean(thetaD), media_I = mean(thetaI), media_delta = mean(delta),
        quantile(delta, c(0.025, 0.975)),
        prob_delta_pos = mean(delta > 0), prob_delta_10 = mean(delta > 0.10)), 3)

# --- 5. Predicción: 5 penaltis de un diestro y 5 de un zurdo ---
yD <- rbinom(N, 5, thetaD)                           # una theta simulada, una tanda simulada
yI <- rbinom(N, 5, thetaI)
round(rbind(diestro = table(yD) / N, zurdo = table(yI) / N), 3)
round(mean(yD > yI), 3)

# --- 6. El dibujo ---
hist(delta, breaks = 40, freq = FALSE, main = "", xlab = "delta = thetaD - thetaI")
abline(v = 0, lty = 2)
