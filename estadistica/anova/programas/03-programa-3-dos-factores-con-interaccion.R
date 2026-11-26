# Programa 3: dos factores con interacción
# Del artículo «ANOVA — práctica con R: un factor, Kruskal-Wallis y dos factores con interacción (y el diagnóstico que casi nadie hace)»
# https://sergiolearns.com/anova-analisis-de-la-varianza-practica/

data(ToothGrowth)
tg <- ToothGrowth
str(tg)
tg$dose <- factor(tg$dose)                       # imprescindible: dose es numérica

round(tapply(tg$len, list(tg$supp, tg$dose), mean), 2)
interaction.plot(tg$dose, tg$supp, tg$len, xlab = "dosis", ylab = "longitud media", trace.label = "forma")

anova2 <- aov(len ~ supp * dose, data = tg)
summary(anova2)

shapiro.test(residuals(anova2))
bartlett.test(len ~ interaction(supp, dose), data = tg)

TukeyHSD(anova2, which = "dose")
