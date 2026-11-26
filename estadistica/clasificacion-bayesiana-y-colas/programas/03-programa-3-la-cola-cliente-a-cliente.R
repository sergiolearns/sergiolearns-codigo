# Programa 3: la cola, cliente a cliente
# Del artículo «Clasificación y colas — práctica con R: un umbral que cuesta dinero, un k elegido sin trampas y una cola simulada»
# https://sergiolearns.com/clasificacion-bayesiana-y-colas-practica/
# Necesita datos/comedor.csv en el directorio de trabajo

sim_cola <- function(N, lambda, mu, k) {
  lle <- cumsum(rexp(N, lambda)); ser <- rexp(N, mu)   # llegadas y duraciones de servicio
  libre <- numeric(k)                                  # cuándo queda libre cada caja
  espera <- numeric(N)
  for (i in 1:N) {
    j <- which.min(libre)                              # la caja que antes se libera
    ini <- max(lle[i], libre[j])                       # empieza al llegar o al quedar libre
    espera[i] <- ini - lle[i]
    libre[j] <- ini + ser[i]
  }
  espera
}
mmk <- function(lambda, mu, k) {
  a <- lambda / mu; rho <- a / k
  if (rho >= 1) return(c(rho = rho, C = 1, Lq = Inf, Wq = Inf))
  p0 <- 1 / (sum(a^(0:(k - 1)) / factorial(0:(k - 1))) + a^k / (factorial(k) * (1 - rho)))
  C <- a^k / (factorial(k) * (1 - rho)) * p0
  c(rho = rho, C = C, Lq = C * rho / (1 - rho), Wq = C * rho / (1 - rho) / lambda)
}
set.seed(61)
e2 <- sim_cola(200000, 1.8, 1, 2); e3 <- sim_cola(200000, 1.8, 1, 3)
round(rbind(sim_2 = c(Wq = mean(e2), P_esperar = mean(e2 > 0), P_mas_de_5 = mean(e2 > 5),
                      q95 = quantile(e2, 0.95)[[1]]),
            sim_3 = c(mean(e3), mean(e3 > 0), mean(e3 > 5), quantile(e3, 0.95)[[1]])), 3)
round(rbind(formula_2 = mmk(1.8, 1, 2)[c("Wq", "C")], formula_3 = mmk(1.8, 1, 3)[c("Wq", "C")]), 3)
set.seed(63)
round(range(replicate(20, mean(sim_cola(500, 1.8, 1, 2)))), 3)   # 20 «días» de 500 clientes
plot(e2[1:400], type = "h", xlab = "cliente", ylab = "espera (min)")
