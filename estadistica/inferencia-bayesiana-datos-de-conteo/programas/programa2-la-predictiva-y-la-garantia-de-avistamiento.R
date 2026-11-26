# Programa 2: la predictiva y la garantía de avistamiento
# sergiolearns.com/inferencia-bayesiana-datos-de-conteo-practica/

alfa1 <- 54; beta1 <- 14                       # la posteriori del programa 1

# --- 1. Una salida: binomial negativa ---
y <- 0:8
pred1 <- dnbinom(y, alfa1, beta1 / (beta1 + 1))
round(rbind(y, pred1, acumulada = cumsum(pred1)), 3)

# --- 2. Un fin de semana: el total de 3 salidas ---
m <- 3
p3 <- beta1 / (beta1 + m)                      # cambia el prob: beta1 / (beta1 + m)
round(c(media = m * alfa1 / beta1, varianza = m * alfa1 / beta1 * (1 + m / beta1),
        inf = qnbinom(0.025, alfa1, p3), sup = qnbinom(0.975, alfa1, p3),
        mas_de_15 = 1 - pnbinom(15, alfa1, p3)), 3)

# --- 3. Comprobación simulando en dos pasos ---
set.seed(2027)
N <- 100000
lambda <- rgamma(N, alfa1, beta1)              # paso 1: una tasa posible por simulación
y1 <- rpois(N, lambda)                         # paso 2: una salida con esa tasa
y3 <- rpois(N, m * lambda)                     # ... o el total de 3 salidas
round(c(cero = mean(y1 == 0), media_1 = mean(y1), var_1 = var(y1),
        media_3 = mean(y3), var_3 = var(y3), mas_de_15 = mean(y3 > 15)), 3)

# --- 4. La garantía: salidas sin avistamientos entre las 40 de agosto ---
devoluciones <- rbinom(N, 40, exp(-lambda))    # con tasa lambda, P(cero) = exp(-lambda)
round(c(media = mean(devoluciones), quantile(devoluciones, c(0.025, 0.975)),
        ninguna = mean(devoluciones == 0), tres_o_mas = mean(devoluciones >= 3)), 3)
barplot(table(factor(devoluciones, levels = 0:6)) / N, xlab = "devoluciones en 40 salidas", ylab = "probabilidad")
