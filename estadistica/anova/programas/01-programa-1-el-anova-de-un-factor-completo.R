# Programa 1: el ANOVA de un factor, completo
# Del artículo «ANOVA — práctica con R: un factor, Kruskal-Wallis y dos factores con interacción (y el diagnóstico que casi nadie hace)»
# https://sergiolearns.com/anova-analisis-de-la-varianza-practica/

data(PlantGrowth)
pg <- PlantGrowth
str(pg)

# 1. Mirar
tapply(pg$weight, pg$group, mean)
boxplot(weight ~ group, data = pg)

# 2. Comprobar hipótesis (en las dos queremos p > 0.05)
tapply(pg$weight, pg$group, function(x) round(shapiro.test(x)$p.value, 3))
bartlett.test(weight ~ group, data = pg)

# 3. Ajustar
anova1 <- aov(weight ~ group, data = pg)
summary(anova1)

# 4. Validar con los residuos
mean(residuals(anova1))
shapiro.test(residuals(anova1))

# 5. Comparar por parejas
TukeyHSD(anova1, conf.level = 0.95)
