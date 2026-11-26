# Soluciones de los ejercicios tipo examen
# Del artículo «Clasificación y colas — ejercicios tipo examen con R: Naïve-Bayes, K-NN, K-medias y colas M/M/k (con la reprografía del campus)»
# https://sergiolearns.com/clasificacion-bayesiana-y-colas-ejercicios/
# Necesita datos/reprografia.rdata en el directorio de trabajo

# ---- Solución del ejercicio 1 ----
load("reprografia.rdata")
train <- pedidos[1:130, ]; test <- pedidos[131:180, ]
pr <- prop.table(table(train$tipo))                        # prioris
vp <- prop.table(table(train$tipo, train$perfil), 1)       # P(perfil | tipo)
va <- prop.table(table(train$tipo, train$acabado), 1)      # P(acabado | tipo)
me <- tapply(train$paginas, train$tipo, mean); de <- tapply(train$paginas, train$tipo, sd)
num <- pr * vp[, "profe"] * va[, "anillas"]                # apartado 2
round(num / sum(num), 3)
round(dnorm(40, me, de), 4)                                # densidad de 40 páginas en cada clase
num2 <- num * dnorm(40, me, de)                            # apartado 3
round(num2 / sum(num2), 3)
post <- function(d) {                                      # P(color) de cada fila de d
  nu <- sapply(names(pr), function(k)
    pr[[k]] * vp[k, d$perfil] * va[k, d$acabado] * dnorm(d$paginas, me[[k]], de[[k]]))
  nu[, "color"] / rowSums(nu)
}
pnb <- ifelse(post(test) > 0.5, "color", "negro")
mc <- table(real = test$tipo, predicho = pnb)
mc
round(sum(diag(mc)) / sum(mc), 3)

# ---- Solución del ejercicio 2 ----
knn_uno <- function(X, clase, x, k) {
  d <- sqrt(colSums((t(X) - x)^2))
  names(which.max(table(clase[order(d)[1:k]])))
}
vars <- c("paginas", "hora")
ce <- colMeans(train[, vars]); es <- apply(train[, vars], 2, sd)
Ztr <- scale(as.matrix(train[, vars]), ce, es); Zte <- scale(as.matrix(test[, vars]), ce, es)
p5 <- apply(Zte, 1, function(x) knn_uno(Ztr, train$tipo, x, 5))
m5 <- table(real = test$tipo, predicho = p5)
m5
round(c(exactitud = sum(diag(m5)) / sum(m5),
        sensibilidad = m5["color", "color"] / sum(m5["color", ]),
        especificidad = m5["negro", "negro"] / sum(m5["negro", ])), 3)
x0 <- (c(25, 12) - ce) / es                                # el pedido nuevo, tipificado
round(x0, 3)
d0 <- sqrt(colSums((t(Ztr) - x0)^2))
table(train$tipo[order(d0)[1:5]])                          # sus 5 vecinos
round(sapply(c(1, 15), function(k)
  mean(apply(Zte, 1, function(x) knn_uno(Ztr, train$tipo, x, k)) == test$tipo)), 3)
set.seed(7)
km <- kmeans(scale(pedidos[, vars]), 2, nstart = 20)
km$size
table(grupo = km$cluster, real = pedidos$tipo)

# ---- Solución del ejercicio 3 ----
c(pedidos = sum(llegadas), media = round(mean(llegadas), 3), varianza = round(var(llegadas), 3))
lam <- sum(llegadas) / 240                                 # por minuto
round(c(ninguno_5 = exp(-lam * 5), mas_de_3 = 1 - ppois(3, lam * 10), mas_de_8 = 1 - pexp(8, lam)), 3)
mu <- length(servicio) / sum(servicio)
round(c(lambda = lam, mu = mu), 4)
rho <- lam / mu
round(c(rho = rho, L = rho / (1 - rho), Lq = rho^2 / (1 - rho),
        W = 1 / (mu - lam), Wq = rho / (mu - lam)), 3)
mmk <- function(lambda, mu, k) {
  a <- lambda / mu; rho <- a / k
  if (rho >= 1) return(c(rho = rho, C = 1, Lq = Inf, Wq = Inf))
  p0 <- 1 / (sum(a^(0:(k - 1)) / factorial(0:(k - 1))) + a^k / (factorial(k) * (1 - rho)))
  C <- a^k / (factorial(k) * (1 - rho)) * p0
  c(rho = rho, C = C, Lq = C * rho / (1 - rho), Wq = C * rho / (1 - rho) / lambda)
}
round(mmk(lam, mu, 2), 3)

# ---- Solución del ejercicio 4 ----
aL <- 2 + sum(llegadas); bL <- 10 + 240; aM <- 2 + length(servicio); bM <- 10 + sum(servicio)
c(aL = aL, bL = bL, aM = aM, bM = bM)
round(c(E_lambda = aL / bL, E_mu = aM / bM, exacta = pbeta(bL / (bL + bM), aL, aM)), 3)
set.seed(8)
N <- 20000
la <- rgamma(N, aL, bL); m_ <- rgamma(N, aM, bM)           # parejas (lambda, mu)
r1 <- la / m_                                              # intensidad con una máquina
round(c(P_estable = mean(r1 < 1), media = mean(r1), quantile(r1, c(0.025, 0.975))), 3)
wq <- ifelse(r1 < 1, r1 / (m_ - la), Inf)                  # Wq de la M/M/1, pareja a pareja
round(c(mediana = median(wq), P_mas_de_10 = mean(wq > 10), P_mas_de_30 = mean(wq > 30)), 3)
round(mean(la < 2 * m_), 3)                                # con dos máquinas
