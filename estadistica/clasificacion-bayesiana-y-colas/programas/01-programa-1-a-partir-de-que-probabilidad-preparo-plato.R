# Programa 1: ¿a partir de qué probabilidad preparo plato?
# Del artículo «Clasificación y colas — práctica con R: un umbral que cuesta dinero, un k elegido sin trampas y una cola simulada»
# https://sergiolearns.com/clasificacion-bayesiana-y-colas-practica/
# Necesita datos/comedor.csv en el directorio de trabajo

comedor <- read.csv("comedor.csv")
train <- comedor[1:150, ]; test <- comedor[151:200, ]
nb_ajusta <- function(d, s = 1) {                       # s = 1: suavizado de Laplace
  tab <- function(v) { t0 <- table(d$pide, v, dnn = NULL) + s; t0 / rowSums(t0) }
  list(priori = prop.table(table(d$pide)), cielo = tab(d$cielo), compania = tab(d$compania),
       media = tapply(d$minutos, d$pide, mean), desv = tapply(d$minutos, d$pide, sd))
}
# probabilidad de plato de cada fila de d, sumando logaritmos
nb_plato <- function(m, d) sapply(1:nrow(d), function(i) {
  num <- sapply(names(m$priori), function(k)
    log(m$priori[[k]]) + log(m$cielo[k, d$cielo[i]]) + log(m$compania[k, d$compania[i]]) +
      dnorm(d$minutos[i], m$media[[k]], m$desv[[k]], log = TRUE))
  1 / (1 + exp(num[["bocadillo"]] - num[["plato"]]))    # normalizar dos clases en logaritmos
})
m <- nb_ajusta(train)
round(m$cielo, 3)
p <- nb_plato(m, test)
round(head(p, 6), 3)
real <- test$pide == "plato"
medidas <- function(u) {
  pr <- p > u                                            # predice plato si p supera el umbral
  c(umbral = u, exactitud = mean(pr == real),
    sensibilidad = sum(pr & real) / sum(real), especificidad = sum(!pr & !real) / sum(!real),
    sobran = sum(pr & !real), faltan = sum(!pr & real),
    coste = 1.5 * sum(pr & !real) + 4 * sum(!pr & real))
}
round(t(sapply(c(0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8), medidas)), 3)
