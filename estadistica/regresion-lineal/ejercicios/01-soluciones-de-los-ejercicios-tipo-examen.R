# Ejercicios tipo examen del tema 6 de ME2: soluciones
# sergiolearns.com (las entradas salen el 10 de enero de 2027)

# ---- Soluciones · Ejercicio 1
anios6 <- c(1, 2, 3, 5, 6, 7); precio6 <- c(14, 13, 11, 9, 7, 6)     # años y precio en miles de euros
mod6 <- lm(precio6 ~ anios6)
round(coef(summary(mod6)), 3)
cat("sigma^2 =", round(summary(mod6)$sigma^2, 3), "  R2 =", round(summary(mod6)$r.squared, 3), "\n")
round(confint(mod6)[2, ], 3)                                         # intervalo de la pendiente

# ---- Soluciones · Ejercicio 1
esc <- summary(mod6)$sigma / sqrt(sum((anios6 - mean(anios6))^2))    # escala de la posteriori
cat("Escala:", round(esc, 3), "  P(beta < -1 | datos) =", round(pt((-1 - coef(mod6)[[2]]) / esc, 4), 3), "\n")

# ---- Soluciones · Ejercicio 2
coches <- read.csv("coches.csv")
summary(coches)
coches$motor <- factor(coches$motor)        # de texto a factor
table(coches$motor)

# ---- Soluciones · Ejercicio 2
reg1 <- lm(log(euros) ~ km + anios + cv + motor + itv, data = coches)
summary(reg1)

# ---- Soluciones · Ejercicio 2
library(lmtest); library(car)
coches <- read.csv("coches.csv"); coches$motor <- factor(coches$motor)
reg1 <- lm(log(euros) ~ km + anios + cv + motor + itv, data = coches)
cat("Media de los residuos:", signif(mean(resid(reg1)), 2), "\n")
cat("Shapiro-Wilk, p-valor:", round(shapiro.test(resid(reg1))$p.value, 3), "\n")
cat("Breusch-Pagan, p-valor:", round(bptest(reg1)$p.value, 3), "\n")
round(vif(reg1), 3)
cat("Correlación entre km y anios:", round(cor(coches$km, coches$anios), 3), "\n")

# ---- Soluciones · Ejercicio 2
reg2 <- lm(log(euros) ~ km + anios + cv + motor, data = coches)
round(coef(summary(reg2)), 4)
cat("R2 ajustado  reg1:", round(summary(reg1)$adj.r.squared, 4), "  reg2:", round(summary(reg2)$adj.r.squared, 4), "\n")
anova(reg2, reg1)

# ---- Soluciones · Ejercicio 3
reg3 <- lm(log(euros) ~ km * motor + anios + cv, data = coches)
round(coef(summary(reg3))[c("km", "km:motorgasolina", "km:motorglp"), ], 4)
anova(reg2, reg3)

# ---- Soluciones · Ejercicio 3
cook <- cooks.distance(reg2)
round(sort(cook, decreasing = TRUE)[1:4], 3)
cat("Umbral 4/n:", 4 / nrow(coches), "\n")
coches[59, ]

# ---- Soluciones · Ejercicio 3
nuevo <- data.frame(km = 90, anios = 6, cv = 110, motor = "gasolina")
round(exp(predict(reg2, newdata = nuevo, interval = "prediction")))
round(exp(predict(reg2, newdata = nuevo, interval = "confidence")))      # para comparar: el de la media
cat("Cambio por 10 000 km más:", round(100 * (exp(10 * coef(reg2)[["km"]]) - 1), 1), "%\n")

# ---- Soluciones · Ejercicio 4
x <- c(1.52, 3.01, 3.52, 3.83, 3.09, 2.10, 3.48, 3.46)      # decenas de km
y <- c(2.91, 6.56, 5.37, 6.76, 5.71, 5.22, 3.32, 5.99)      # kWh
beta_g <- sum(x * y) / sum(x^2)                             # EMV
cat("Suma xy =", round(sum(x * y), 3), "  suma x2 =", round(sum(x^2), 3), "  beta =", round(beta_g, 3), "\n")
v_post <- 1 / sum(x^2)                                      # varianza a posteriori con sigma2 = 1
cat("Posteriori: N(", round(beta_g, 3), ",", round(v_post, 3), ")\n")
cat("Intervalo de probabilidad 0.99:", round(qnorm(c(0.005, 0.995), beta_g, sqrt(v_post)), 3), "\n")
cat("lm por el origen:", round(coef(lm(y ~ x - 1)), 3), "\n")

# ---- Soluciones · Bonus
beta0 <- 1.5; s02 <- 0.25                                   # priori del fabricante
prec <- 1 / s02 + sum(x^2)                                  # precisión a posteriori (sigma2 = 1)
cat("Posteriori: N(", round((beta0 / s02 + sum(x * y)) / prec, 3), ",", round(1 / prec, 3), ")\n")
cat("Peso de la priori:", round((1 / s02) / prec, 3), "\n")

# ---- ¿Qué falla aquí? · Fragmento 2: el intervalo que hace caro todo
round(exp(predict(reg2, data.frame(km = 90, anios = 6, cv = 110, motor = "gasolina"), interval = "confidence")))
