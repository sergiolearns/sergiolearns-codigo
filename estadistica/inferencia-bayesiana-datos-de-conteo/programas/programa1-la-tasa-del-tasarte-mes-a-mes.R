# Programa 1: la tasa del Tasarte, mes a mes
# sergiolearns.com/inferencia-bayesiana-datos-de-conteo-practica/

# --- 1. Los datos del Tasarte, por meses ---
load("salidas.rdata")                                   # crea el data frame «salidas»
str(salidas)
tas <- salidas[salidas$barco == "Tasarte", ]            # solo las filas del Tasarte
mes <- factor(tas$mes, levels = c("mayo", "junio", "julio"))   # el orden del calendario, no el alfabético
vistos <- as.vector(tapply(tas$avistamientos, mes, sum))       # avistamientos de cada mes
hechas <- as.vector(tapply(tas$avistamientos, mes, length))    # salidas de cada mes
rbind(vistos, hechas)

# --- 2. La priori y la actualización ---
alfa0 <- 6; beta0 <- 2
alfa <- alfa0 + c(0, cumsum(vistos))                    # los sucesos, a alfa
beta <- beta0 + c(0, cumsum(hechas))                    # las observaciones, a beta
evolucion <- data.frame(hasta = c("priori", "mayo", "junio", "julio"), alfa, beta,
                        media = alfa / beta,
                        inf = qgamma(0.025, alfa, beta), sup = qgamma(0.975, alfa, beta))
evolucion$ancho <- evolucion$sup - evolucion$inf
print(evolucion, digits = 4)

# --- 3. La posteriori final ---
alfa1 <- alfa[4]; beta1 <- beta[4]
hpd <- function(a, b, nivel = 0.95) {
  largo <- function(p) qgamma(p + nivel, a, b) - qgamma(p, a, b)
  p <- optimize(largo, c(0, 1 - nivel))$minimum
  qgamma(c(p, p + nivel), a, b)
}
round(c(emv = sum(vistos) / sum(hechas), media = alfa1 / beta1,
        mediana = qgamma(0.5, alfa1, beta1), moda = (alfa1 - 1) / beta1), 3)
round(rbind(colas_iguales = qgamma(c(0.025, 0.975), alfa1, beta1), hpd = hpd(alfa1, beta1)), 3)

# --- 4. Otras prioris: Jeffreys, plana y una muy segura ---
prioris <- rbind(biologa = c(6, 2), jeffreys = c(0.5, 0), plana = c(1, 0), terca = c(60, 20))
a <- prioris[, 1] + sum(vistos); b <- prioris[, 2] + sum(hechas)
round(cbind(alfa1 = a, beta1 = b, media = a / b, moda = (a - 1) / b,
            inf = qgamma(0.025, a, b), sup = qgamma(0.975, a, b)), 3)

# --- 5. El dibujo ---
curve(dgamma(x, alfa1, beta1), from = 0, to = 8, lwd = 2, xlab = "lambda", ylab = "densidad")
for (k in 1:3) curve(dgamma(x, alfa[k], beta[k]), add = TRUE, lty = k + 1)
