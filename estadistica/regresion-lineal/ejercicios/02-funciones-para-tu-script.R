# Para tu script: lo que conviene llevar preparado

# ---- Para tu script {#para-tu-script}
# ---- Tema 6: regresión lineal ----
library(lmtest); library(car)

# Regresión simple a mano: devuelve todo lo que se suele pedir en papel
reg_simple <- function(x, y) {
  n <- length(x); SSx <- sum((x - mean(x))^2); SSy <- sum((y - mean(y))^2)
  SSxy <- sum((x - mean(x)) * (y - mean(y)))
  b <- SSxy / SSx; a <- mean(y) - b * mean(x)
  SSres <- SSy - SSxy^2 / SSx; s2 <- SSres / (n - 2)
  c(alfa = a, beta = b, SSx = SSx, SSxy = SSxy, SSy = SSy, SSres = SSres,
    sigma2 = s2, R2 = 1 - SSres / SSy, se_beta = sqrt(s2 / SSx))
}

# Diagnóstico en una fila: p-valores (H0 = el supuesto se cumple), VIF máximo y R2 ajustado
reg_diag <- function(m) {
  v <- tryCatch(vif(m), error = function(e) NA)        # vif falla si solo hay una explicativa
  c(media_res = mean(resid(m)), shapiro = shapiro.test(resid(m))$p.value,
    bp = unname(bptest(m)$p.value), dw = dwtest(m)$p.value,
    vif_max = if (is.matrix(v)) max(v[, 3]) else max(v),
    cook_max = max(cooks.distance(m)), R2_aj = summary(m)$adj.r.squared)
}

# Efectos en porcentaje de un modelo con log(y)
reg_pct <- function(m) round(100 * (exp(coef(m)[-1]) - 1), 2)

# Predicción en la escala original cuando la respuesta es log(y)
reg_pred_log <- function(m, nuevo, tipo = "prediction", nc = 0.95)
  exp(predict(m, newdata = nuevo, interval = tipo, level = nc))

# Pendiente bayesiana: priori plana (s02 = Inf) o N(b0, s02); sigma2 conocida o estimada (NULL)
reg_bayes <- function(x, y, b0 = 0, s02 = Inf, sigma2 = NULL, nc = 0.95) {
  r <- reg_simple(x, y); n <- length(x)
  if (is.null(sigma2)) {                               # varianza desconocida y priori plana: t con n - 2 g.l.
    esc <- r[["se_beta"]]
    return(c(centro = r[["beta"]], escala = esc, gl = n - 2,
             ic = r[["beta"]] + c(-1, 1) * qt((1 + nc) / 2, n - 2) * esc))
  }
  prec <- 1 / s02 + r[["SSx"]] / sigma2                # se suman las precisiones
  b1 <- ((if (is.finite(s02)) b0 / s02 else 0) + r[["SSx"]] * r[["beta"]] / sigma2) / prec
  c(media = b1, var = 1 / prec, ic = qnorm(c((1 - nc) / 2, (1 + nc) / 2), b1, sqrt(1 / prec)))
}

# Recta por el origen, y = beta x + e, con sigma2 conocida y priori plana o N(b0, s02)
origen_bayes <- function(x, y, sigma2 = 1, b0 = 0, s02 = Inf, nc = 0.95) {
  prec <- 1 / s02 + sum(x^2) / sigma2
  b1 <- ((if (is.finite(s02)) b0 / s02 else 0) + sum(x * y) / sigma2) / prec
  c(emv = sum(x * y) / sum(x^2), media = b1, var = 1 / prec,
    ic = qnorm(c((1 - nc) / 2, (1 + nc) / 2), b1, sqrt(1 / prec)))
}

# Uso con los ejercicios
round(reg_simple(c(1, 2, 3, 5, 6, 7), c(14, 13, 11, 9, 7, 6)), 3)
round(reg_bayes(c(1, 2, 3, 5, 6, 7), c(14, 13, 11, 9, 7, 6)), 3)
coches <- read.csv("coches.csv"); coches$motor <- factor(coches$motor)
reg2 <- lm(log(euros) ~ km + anios + cv + motor, data = coches)
round(reg_diag(reg2), 3)
reg_pct(reg2)
round(reg_pred_log(reg2, data.frame(km = 90, anios = 6, cv = 110, motor = "gasolina")))
round(origen_bayes(c(1.52, 3.01, 3.52, 3.83, 3.09, 2.10, 3.48, 3.46),
                   c(2.91, 6.56, 5.37, 6.76, 5.71, 5.22, 3.32, 5.99), nc = 0.99), 3)
