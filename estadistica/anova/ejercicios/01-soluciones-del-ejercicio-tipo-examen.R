# Soluciones del ejercicio tipo examen
# Del artículo «ANOVA — ejercicios tipo examen con R: los repartos de la pizzería (un factor, dos factores y una tabla con huecos)»
# https://sergiolearns.com/anova-analisis-de-la-varianza-ejercicios/

# Datos: datos/reparto.rdata (déjalo en tu carpeta de trabajo)
load("reparto.rdata")
str(reparto)
head(reparto, 4)

# ---- Solución del apartado 1 ----
attach(reparto)
tapply(minutos, vehiculo, mean)
tapply(minutos, vehiculo, shapiro.test)
bartlett.test(minutos, vehiculo)

# ---- Solución del apartado 2 ----
anova.1f <- aov(minutos ~ vehiculo)
summary(anova.1f)
mean(anova.1f$residuals)
shapiro.test(anova.1f$residuals)
TukeyHSD(anova.1f, conf.level = 0.95)

# ---- Solución del apartado 3 ----
kruskal.test(minutos ~ vehiculo)

# ---- Solución del apartado 4 ----
round(tapply(minutos, list(vehiculo, franja), mean), 3)
interaction.plot(vehiculo, franja, minutos)
anova2.int <- aov(minutos ~ vehiculo + franja + vehiculo * franja)
summary(anova2.int)
mean(anova2.int$residuals)
shapiro.test(anova2.int$residuals)
bartlett.test(minutos ~ interaction(vehiculo, franja))

# ---- Solución del apartado 5 ----
TukeyHSD(anova2.int, which = c("vehiculo", "franja"), conf.level = 0.95)

# ---- Solución del apartado 6 ----
library(lsr)
load("reparto.rdata")
anova2.int <- aov(minutos ~ vehiculo + franja + vehiculo * franja, data = reparto)
etaSquared(anova2.int)

sc <- summary(anova2.int)[[1]][, "Sum Sq"]
round(rbind(eta2 = sc[1:3] / sum(sc), eta2_parcial = sc[1:3] / (sc[1:3] + sc[4])), 3)

# ---- Solución del apartado 7 ----
pf(60 / 3 / (120 / 20), 3, 20, lower.tail = FALSE)
