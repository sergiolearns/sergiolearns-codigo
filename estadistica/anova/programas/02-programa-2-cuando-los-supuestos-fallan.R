# Programa 2: cuando los supuestos fallan
# Del artículo «ANOVA — práctica con R: un factor, Kruskal-Wallis y dos factores con interacción (y el diagnóstico que casi nadie hace)»
# https://sergiolearns.com/anova-analisis-de-la-varianza-practica/

data(InsectSprays)
is <- InsectSprays
medias    <- tapply(is$count, is$spray, mean)
varianzas <- tapply(is$count, is$spray, var)
round(rbind(medias, varianzas), 2)
plot(medias, varianzas, pch = 19, xlab = "media", ylab = "varianza")
text(medias, varianzas, names(medias), pos = 3)

# Comprobar hipótesis
tapply(is$count, is$spray, function(x) round(shapiro.test(x)$p.value, 3))
bartlett.test(count ~ spray, data = is)
shapiro.test(residuals(aov(count ~ spray, data = is)))

# No se cumplen: contraste no paramétrico
kruskal.test(count ~ spray, data = is)
round(tapply(rank(is$count), is$spray, mean), 2)             # rango medio de cada insecticida
pairwise.wilcox.test(is$count, is$spray, p.adjust.method = "bonferroni", exact = FALSE)
