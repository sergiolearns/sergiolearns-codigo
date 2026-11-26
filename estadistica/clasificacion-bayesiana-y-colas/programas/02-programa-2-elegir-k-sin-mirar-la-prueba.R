# Programa 2: elegir k sin mirar la prueba
# Del artículo «Clasificación y colas — práctica con R: un umbral que cuesta dinero, un k elegido sin trampas y una cola simulada»
# https://sergiolearns.com/clasificacion-bayesiana-y-colas-practica/
# Necesita datos/comedor.csv en el directorio de trabajo
# Necesita haber ejecutado antes el programa 1 (usa train, test, p y real)

knn_uno <- function(X, clase, x, k) {
  d <- sqrt(colSums((t(X) - x)^2))
  names(which.max(table(clase[order(d)[1:k]])))
}
vars <- c("minutos", "hora")
set.seed(44)
pliegue <- sample(rep(1:5, length.out = nrow(train)))   # a cada cliente, un pliegue al azar
table(pliegue)
cv <- function(k) mean(sapply(1:5, function(f) {
  A <- train[pliegue != f, ]; B <- train[pliegue == f, ]          # 120 para ajustar, 30 para validar
  ce <- colMeans(A[, vars]); es <- apply(A[, vars], 2, sd)        # la escala, solo con A
  ZA <- scale(as.matrix(A[, vars]), ce, es); ZB <- scale(as.matrix(B[, vars]), ce, es)
  mean(apply(ZB, 1, function(x) knn_uno(ZA, A$pide, x, k)) == B$pide)
}))
ks <- c(1, 3, 5, 7, 9, 11, 15, 21, 31, 51)
acc <- sapply(ks, cv)
round(rbind(k = ks, validacion = acc), 3)
mejor <- ks[which.max(acc)]
mejor
# ahora sí: ajustar con los 150 y mirar la prueba una sola vez
ce <- colMeans(train[, vars]); es <- apply(train[, vars], 2, sd)
Ztr <- scale(as.matrix(train[, vars]), ce, es); Zte <- scale(as.matrix(test[, vars]), ce, es)
pk <- apply(Zte, 1, function(x) knn_uno(Ztr, train$pide, x, mejor))
table(real = test$pide, predicho = pk)
round(c(knn = mean(pk == test$pide), naive_bayes = mean((p > 0.5) == real),
        siempre_plato = mean(real)), 3)
