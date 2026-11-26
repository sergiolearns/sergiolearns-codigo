# Funciones para tu script
# Del artículo «Clasificación y colas — ejercicios tipo examen con R: Naïve-Bayes, K-NN, K-medias y colas M/M/k (con la reprografía del campus)»
# https://sergiolearns.com/clasificacion-bayesiana-y-colas-ejercicios/

# ---- Tema 10: clasificación y colas ----
# Naïve-Bayes con rasgos categóricos (cat) y numéricos (num); y = nombre de la columna de la clase
nb_ajusta <- function(d, y, cat = character(0), num = character(0), s = 1) {
  cl <- d[[y]]
  list(y = y, cat = cat, num = num, priori = prop.table(table(cl)),
       tablas = lapply(setNames(cat, cat), function(v) { t0 <- table(cl, d[[v]]) + s; t0 / rowSums(t0) }),
       media = lapply(setNames(num, num), function(v) tapply(d[[v]], cl, mean)),
       desv = lapply(setNames(num, num), function(v) tapply(d[[v]], cl, sd)))
}
# matriz de probabilidades a posteriori: una fila por caso, una columna por clase
nb_post <- function(m, d) {
  cl <- names(m$priori)
  lp <- sapply(cl, function(k) {
    s <- rep(log(m$priori[[k]]), nrow(d))
    for (v in m$cat) s <- s + log(m$tablas[[v]][k, as.character(d[[v]])])
    for (v in m$num) s <- s + dnorm(d[[v]], m$media[[v]][[k]], m$desv[[v]][[k]], log = TRUE)
    s
  })
  lp <- matrix(lp, ncol = length(cl), dimnames = list(NULL, cl))
  e <- exp(lp - apply(lp, 1, max)); e / rowSums(e)
}
# medidas de una matriz de confusión 2 x 2 (filas: real; columnas: predicho)
medidas <- function(mc, positiva) {
  neg <- setdiff(rownames(mc), positiva)
  round(c(exactitud = sum(diag(mc)) / sum(mc), sensibilidad = mc[positiva, positiva] / sum(mc[positiva, ]),
          especificidad = mc[neg, neg] / sum(mc[neg, ]), precision = mc[positiva, positiva] / sum(mc[, positiva])), 3)
}
# K-NN: clasifica las filas de Xte con el entrenamiento Xtr (tipifica con la escala de Xtr)
knn_clas <- function(Xtr, clase, Xte, k) {
  ce <- colMeans(Xtr); es <- apply(Xtr, 2, sd)
  A <- scale(as.matrix(Xtr), ce, es); B <- scale(as.matrix(Xte), ce, es)
  apply(B, 1, function(x) names(which.max(table(clase[order(colSums((t(A) - x)^2))[1:k]]))))
}
# colas
mm1 <- function(lambda, mu) {
  rho <- lambda / mu
  c(rho = rho, L = rho / (1 - rho), Lq = rho^2 / (1 - rho), W = 1 / (mu - lambda), Wq = rho / (mu - lambda))
}
mmk <- function(lambda, mu, k) {
  a <- lambda / mu; rho <- a / k
  if (rho >= 1) return(c(rho = rho, C = 1, Lq = Inf, Wq = Inf, W = Inf, L = Inf))
  p0 <- 1 / (sum(a^(0:(k - 1)) / factorial(0:(k - 1))) + a^k / (factorial(k) * (1 - rho)))
  C <- a^k / (factorial(k) * (1 - rho)) * p0
  Lq <- C * rho / (1 - rho); Wq <- Lq / lambda
  c(rho = rho, C = C, Lq = Lq, Wq = Wq, W = Wq + 1 / mu, L = Lq + a)
}
# probabilidad a posteriori de que la cola sea estable: lambda ~ Gamma(aL, bL), mu ~ Gamma(aM, bM)
p_estable <- function(aL, bL, aM, bM, k = 1) pbeta(k * bL / (k * bL + bM), aL, aM)
