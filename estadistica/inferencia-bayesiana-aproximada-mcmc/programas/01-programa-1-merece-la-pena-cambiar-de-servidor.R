# Programa 1: ¿merece la pena cambiar de servidor?
# Del artículo «Inferencia bayesiana aproximada — práctica con R: Monte Carlo, Metropolis y Gibbs con datos que se resisten»
# https://sergiolearns.com/inferencia-bayesiana-aproximada-mcmc-practica/

tA <- c(0.09, 0.41, 0.58, 0.96, 4.72, 1.09, 0.34, 0.87, 3.15, 1.65,
        0.51, 4.92, 4.32, 0.60, 3.42, 1.73, 0.65, 4.81, 7.93, 5.07)
tB <- c(1.21, 0.48, 2.95, 0.77, 1.86, 0.33, 3.62, 1.05, 0.59, 2.24,
        0.92, 1.47, 0.18, 2.61, 1.12)
a0 <- 2; b0 <- 4                                   # priori Gamma(2, 4) para las dos tasas
# posteriori Gamma(a0 + n, b0 + suma de tiempos) de cada servidor
pA <- c(a0 + length(tA), b0 + sum(tA)); pB <- c(a0 + length(tB), b0 + sum(tB))
rbind(A = c(n = length(tA), suma = sum(tA), media = mean(tA)),
      B = c(length(tB), sum(tB), mean(tB)))
rbind(A = pA, B = pB)

set.seed(91)
N <- 20000
thA <- rgamma(N, pA[1], pA[2]); thB <- rgamma(N, pB[1], pB[2])   # N parejas (thA, thB)
ratio <- thB / thA                                 # cuántas veces más rápido es B
pB_gana <- mean(thB > thA)
# una proporción estimada con N muestras tiene error sqrt(p (1 - p) / N)
round(c(P_B_mas_rapido = pB_gana, error_MC = sqrt(pB_gana * (1 - pB_gana) / N)), 4)
round(c(media = mean(ratio), mediana = median(ratio), quantile(ratio, c(0.025, 0.975))), 3)
round(c(P_25 = mean(ratio > 1.25), P_doble = mean(ratio > 2)), 3)
ahorro <- 1 / thA - 1 / thB                        # segundos que ahorra B en cada carga
round(c(media = mean(ahorro), quantile(ahorro, c(0.025, 0.975)),
        P_mas_de_1s = mean(ahorro > 1)), 3)
hist(ratio, breaks = seq(0, ceiling(max(ratio)), 0.2), freq = FALSE, main = "theta_B / theta_A")
abline(v = 1.25, lty = 2)

set.seed(92)
est <- function(N) mean(rgamma(N, pB[1], pB[2]) / rgamma(N, pA[1], pA[2]) > 1.25)
tab <- sapply(c(100, 1000, 10000, 100000), function(N) {
  r <- replicate(20, est(N))                       # 20 estimaciones con ese N
  c(N = N, minimo = min(r), maximo = max(r), desv = sd(r))
})
round(t(tab), 4)
