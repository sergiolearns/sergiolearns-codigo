# Programa 2: las visitas de un blog, o cuándo una recta no es una recta
# sergiolearns.com/regresion-lineal-practica-con-r/ (ME2, tema 6)

semana <- 1:14
visitas <- c(54, 63, 63, 93, 150, 142, 194, 186, 268, 290, 360, 565, 637, 628)

lineal <- lm(visitas ~ semana)                 # modelo lineal
expo <- lm(log(visitas) ~ semana)              # modelo exponencial (lineal en el logaritmo)
round(coef(summary(expo)), 4)
cat("Crecimiento semanal:", round(100 * (exp(coef(expo)[[2]]) - 1), 1), "%\n")

# Comparar los dos en la escala de las visitas
aj_exp <- exp(fitted(expo))                    # ajustados del exponencial, deshecho el logaritmo
r2 <- function(obs, aj) 1 - sum((obs - aj)^2) / sum((obs - mean(obs))^2)
cat("R2 lineal:", round(r2(visitas, fitted(lineal)), 3),
    "  R2 exponencial (en visitas):", round(r2(visitas, aj_exp), 3),
    "  R2 del summary (en logaritmos):", round(summary(expo)$r.squared, 3), "\n")
round(resid(lineal))                           # los residuos del lineal, en orden

# Predicción para la semana 16
nueva <- data.frame(semana = 16)
round(predict(lineal, nueva, interval = "prediction"))
round(exp(predict(expo, nueva, interval = "prediction")))

plot(semana, visitas, pch = 19, xlab = "Semana", ylab = "Visitas")
abline(lineal, lty = 2, lwd = 2)
lines(semana, aj_exp, lwd = 2)
legend("topleft", c("Lineal", "Exponencial"), lty = c(2, 1), lwd = 2)
