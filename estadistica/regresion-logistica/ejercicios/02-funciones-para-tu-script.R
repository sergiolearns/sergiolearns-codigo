# Funciones para tu script
# Del artículo «Regresión logística — ejercicios tipo examen con R: quién renueva en el gimnasio (logit, efectos marginales y matriz de confusión)»
# https://sergiolearns.com/regresion-logistica-ejercicios/

# ---- REGRESIÓN LOGÍSTICA: cambia solo estas líneas ----
train <- read.csv("gimnasio_train.csv", stringsAsFactors = TRUE)
test  <- read.csv("gimnasio_test.csv", stringsAsFactors = TRUE)
f1 <- renueva ~ visitas + distancia + tarifa                 # modelo 1
f2 <- renueva ~ visitas + distancia + tarifa + log(cuota) + edad   # modelo 2
y  <- "renueva"                                              # nombre de la respuesta (0/1)
umbral <- 0.5
# --------------------------------------------------------

logit_completo <- function(f, train, test, y, umbral = 0.5) {
  m <- glm(f, data = train, family = binomial("logit"))
  cat("\n================ ", deparse(f), "\n")
  print(round(coef(summary(m)), 4))
  cat("\nOdds ratio e IC 95 % (Wald):\n")
  print(round(cbind(OR = exp(coef(m)), exp(confint.default(m))), 3))
  cat("\nAIC:", round(AIC(m), 3), "  pseudo-R2 McFadden:", round(1 - m$deviance / m$null.deviance, 3), "\n")
  G <- m$null.deviance - m$deviance; q <- m$df.null - m$df.residual
  cat("Contraste global: G =", round(G, 3), "con", q, "g. l., p-valor", signif(pchisq(G, q, lower.tail = FALSE), 3), "\n")
  p  <- predict(m, newdata = test, type = "response")
  cl <- factor(ifelse(p > umbral, 1, 0), levels = 0:1)
  tb <- table(observado = test[[y]], predicho = cl)
  cat("\nMatriz de confusión sobre test (umbral", umbral, "):\n"); print(tb)
  cat("Aciertos:", round(100 * sum(diag(tb)) / sum(tb), 1), "%   (decir siempre 1:", round(100 * mean(test[[y]]), 1), "%)\n")
  invisible(m)
}

m1 <- logit_completo(f1, train, test, y, umbral)
m2 <- logit_completo(f2, train, test, y, umbral)
anova(m1, m2, test = "Chisq")            # solo si están anidados
# library(mfx); logitmfx(m1, data = train)   # efectos marginales
