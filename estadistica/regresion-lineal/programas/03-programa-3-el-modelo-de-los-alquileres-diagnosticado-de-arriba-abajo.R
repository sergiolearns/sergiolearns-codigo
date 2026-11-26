# Programa 3: el modelo de los alquileres, diagnosticado de arriba abajo
# sergiolearns.com/regresion-lineal-practica-con-r/ (ME2, tema 6)

library(lmtest); library(car)
pisos <- read.csv("pisos.csv")
pisos$zona <- factor(pisos$zona)                     # la zona es un factor

# Una fila de diagnóstico por modelo
diagnostico <- function(m) {
  v <- vif(m)
  vmax <- if (is.matrix(v)) max(v[, 3]) else max(v)  # con factores, vif devuelve una matriz
  c(shapiro = shapiro.test(resid(m))$p.value,        # H0: residuos normales
    bp = unname(bptest(m)$p.value),                  # H0: varianza constante (unname quita el nombre «BP»)
    dw = dwtest(m)$p.value,                          # H0: sin autocorrelación
    vif_max = vmax,
    R2_aj = summary(m)$adj.r.squared)
}

m_niv <- lm(euros ~ metros + zona + terraza, data = pisos)               # en euros, sin logaritmo
m_log <- lm(log(euros) ~ metros + habs + zona + terraza, data = pisos)   # en logaritmos
m_fin <- lm(log(euros) ~ metros + zona + terraza, data = pisos)          # sin habs
round(rbind(m_niv = diagnostico(m_niv), m_log = diagnostico(m_log), m_fin = diagnostico(m_fin)), 3)

round(coef(summary(m_fin)), 4)
round(100 * (exp(coef(m_fin)[-1]) - 1), 1)           # efectos en porcentaje

# Tasar tres anuncios
anuncios <- data.frame(metros = c(45, 80, 100), zona = c("Guanarteme", "Schamann", "Vegueta"),
                       terraza = c(0, 1, 0), pide = c(900, 690, 1150))
tasa <- exp(predict(m_fin, newdata = anuncios, interval = "prediction"))
cbind(anuncios, round(tasa))

par(mfrow = c(1, 2))
plot(fitted(m_niv), resid(m_niv), pch = 19, main = "En euros", xlab = "Ajustados", ylab = "Residuos"); abline(h = 0, lty = 2)
plot(fitted(m_fin), resid(m_fin), pch = 19, main = "En logaritmos", xlab = "Ajustados", ylab = "Residuos"); abline(h = 0, lty = 2)
