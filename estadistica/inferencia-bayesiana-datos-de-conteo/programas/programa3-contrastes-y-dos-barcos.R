# Programa 3: contrastes y dos barcos
# sergiolearns.com/inferencia-bayesiana-datos-de-conteo-practica/

load("salidas.rdata")
s <- tapply(salidas$avistamientos, salidas$barco, sum)       # avistamientos por barco
n <- tapply(salidas$avistamientos, salidas$barco, length)    # salidas por barco
h <- tapply(salidas$horas, salidas$barco, sum)               # horas de mar por barco
round(rbind(avistamientos = s, salidas = n, horas = h, por_salida = s / n, por_hora = s / h), 3)

# --- 1. Hipótesis simples para el Tasarte: H0: lambda = 3 frente a H1: lambda = 4 ---
sT <- s["Tasarte"]; nT <- n["Tasarte"]
B01 <- (3 / 4)^sT * exp(-nT * (3 - 4))                       # cociente de verosimilitudes de Poisson
p0 <- 0.5 * B01 / (0.5 * B01 + 0.5)                          # con probabilidades a priori 1/2 y 1/2
round(c(B01 = unname(B01), B10 = unname(1 / B01), p0 = unname(p0), p1 = unname(1 - p0)), 3)

# --- 2. Contraste unilateral: H0: lambda <= 3 frente a H1: lambda > 3 (priori Gamma(6, 2)) ---
pi0 <- pgamma(3, 6, 2); q0 <- pgamma(3, 6 + sT, 2 + nT)
round(c(priori_H0 = pi0, post_H0 = unname(q0), post_H1 = unname(1 - q0),
        B10 = unname(((1 - q0) / q0) / ((1 - pi0) / pi0))), 4)

# --- 3. Dos barcos, por salida y por hora (Jeffreys en los dos) ---
set.seed(2027)
N <- 100000
comparar <- function(expoT, expoG) {                         # expo: lo que se suma a beta
  lT <- rgamma(N, 0.5 + s["Tasarte"], expoT)
  lG <- rgamma(N, 0.5 + s["Guayedra"], expoG)
  c(tasa_T = mean(lT), tasa_G = mean(lG), prob_T_mayor = mean(lT > lG),
    cociente = mean(lT / lG), quantile(lT / lG, c(0.025, 0.975)))
}
round(rbind(por_salida = comparar(n["Tasarte"], n["Guayedra"]),
            por_hora = comparar(h["Tasarte"], h["Guayedra"])), 3)

# --- 4. El dibujo: la diferencia de tasas por hora ---
set.seed(2027)
delta <- rgamma(N, 0.5 + s["Tasarte"], h["Tasarte"]) - rgamma(N, 0.5 + s["Guayedra"], h["Guayedra"])
hist(delta, breaks = 40, freq = FALSE, main = "", xlab = "delta = tasa por hora del Tasarte - del Guayedra")
abline(v = 0, lty = 2)
