# Programa 2: cinco semanas de penaltis, de la priori a la posteriori
# sergiolearns.com/inferencia-bayesiana-datos-binarios-practica/

# --- 1. Los datos ---
load("penaltis.rdata")                        # crea el data frame «penaltis»
str(penaltis)
paradas <- as.vector(tapply(penaltis$parado, penaltis$semana, sum))      # paradas de cada semana (as.vector quita los nombres)
tirados <- as.vector(tapply(penaltis$parado, penaltis$semana, length))   # penaltis de cada semana

# --- 2. La priori del entrenador: media 0,25 y moda 0,2 ---
alfa0 <- 3; beta0 <- 9

# --- 3. La actualización, semana a semana ---
alfa <- alfa0 + c(0, cumsum(paradas))                 # el 0 de delante es la semana 0: la priori
beta <- beta0 + c(0, cumsum(tirados - paradas))       # a beta se le suman los que NO paró
evolucion <- data.frame(semana = 0:5, alfa, beta,
                        media = alfa / (alfa + beta),
                        inf = qbeta(0.025, alfa, beta),      # qbeta acepta vectores de parámetros
                        sup = qbeta(0.975, alfa, beta))
evolucion$ancho <- evolucion$sup - evolucion$inf
round(evolucion, 3)

# --- 4. La posteriori final y sus resúmenes ---
alfa1 <- alfa[6]; beta1 <- beta[6]
hpd <- function(a, b, nivel = 0.95) {
  largo <- function(p) qbeta(p + nivel, a, b) - qbeta(p, a, b)
  p <- optimize(largo, c(0, 1 - nivel))$minimum       # el tramo más corto con esa probabilidad
  qbeta(c(p, p + nivel), a, b)
}
round(c(emv = sum(paradas) / sum(tirados), media = alfa1 / (alfa1 + beta1),
        mediana = qbeta(0.5, alfa1, beta1), moda = (alfa1 - 1) / (alfa1 + beta1 - 2)), 3)
round(rbind(colas_iguales = qbeta(c(0.025, 0.975), alfa1, beta1), hpd = hpd(alfa1, beta1)), 3)

# --- 5. ¿Y con otra priori? ---
prioris <- rbind(entrenador = c(3, 9), uniforme = c(1, 1), jeffreys = c(0.5, 0.5), terca = c(30, 90))
a <- prioris[, 1] + sum(paradas); b <- prioris[, 2] + sum(tirados - paradas)
round(cbind(alfa1 = a, beta1 = b, media = a / (a + b), inf = qbeta(0.025, a, b), sup = qbeta(0.975, a, b)), 3)

# --- 6. El dibujo: la media y el intervalo de cada semana ---
plot(evolucion$semana, evolucion$media, ylim = c(0, 0.6), pch = 19, xlab = "semana", ylab = "theta")
segments(evolucion$semana, evolucion$inf, evolucion$semana, evolucion$sup)
abline(h = sum(paradas) / sum(tirados), lty = 2)
