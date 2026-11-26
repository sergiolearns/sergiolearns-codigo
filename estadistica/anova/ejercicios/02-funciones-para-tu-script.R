# Funciones para tu script
# Del artículo «ANOVA — ejercicios tipo examen con R: los repartos de la pizzería (un factor, dos factores y una tabla con huecos)»
# https://sergiolearns.com/anova-analisis-de-la-varianza-ejercicios/

# ---- ANOVA: cambia solo estas líneas ----
load("reparto.rdata")
d <- reparto; y <- "minutos"; A <- "vehiculo"; B <- "franja"     # B <- NULL si solo hay un factor
alfa <- 0.05
# -----------------------------------------

anova_completo <- function(d, y, A, B = NULL, alfa = 0.05) {
  d[[A]] <- factor(d[[A]]); Y <- d[[y]]; G <- d[[A]]
  cat("\n=== UN FACTOR:", y, "~", A, "===\nMedias:\n"); print(round(tapply(Y, G, mean), 3))
  p_sh <- tapply(Y, G, function(x) shapiro.test(x)$p.value); p_ba <- bartlett.test(Y, G)$p.value
  cat("Shapiro por grupo (p):", round(p_sh, 3), "  Bartlett (p):", round(p_ba, 3), "\n")
  ok <- all(p_sh > alfa) && p_ba > alfa
  cat(if (ok) "-> Supuestos cumplidos: ANOVA paramétrico\n" else "-> Algún supuesto falla: mira Kruskal-Wallis\n")
  a1 <- aov(Y ~ G); print(summary(a1))
  cat("Residuos: media", signif(mean(residuals(a1)), 2), "  Shapiro (p):", round(shapiro.test(residuals(a1))$p.value, 3), "\n")
  print(TukeyHSD(a1)$G)
  kw <- kruskal.test(Y ~ G); cat("Kruskal-Wallis:", round(kw$statistic, 3), "con", kw$parameter, "g. l., p =", signif(kw$p.value, 3), "\n")
  if (!is.null(B)) {
    d[[B]] <- factor(d[[B]]); H <- d[[B]]
    cat("\n=== DOS FACTORES:", y, "~", A, "*", B, "===\nMedias por casilla:\n"); print(round(tapply(Y, list(G, H), mean), 3))
    a2 <- aov(Y ~ G * H); print(summary(a2))
    cat("Residuos: Shapiro (p):", round(shapiro.test(residuals(a2))$p.value, 3),
        "  Bartlett por casillas (p):", round(bartlett.test(Y ~ interaction(G, H))$p.value, 3), "\n")
    sc <- summary(a2)[[1]][, "Sum Sq"]
    cat("Eta cuadrado (global / parcial):\n")
    print(round(rbind(global = sc[1:3] / sum(sc), parcial = sc[1:3] / (sc[1:3] + sc[4])), 3))
    return(invisible(a2))
  }
  invisible(a1)
}

m <- anova_completo(d, y, A, B, alfa)
