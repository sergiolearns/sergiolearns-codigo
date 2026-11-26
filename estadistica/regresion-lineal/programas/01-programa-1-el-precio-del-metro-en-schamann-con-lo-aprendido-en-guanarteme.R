# Programa 1: el precio del metro en Schamann, con lo aprendido en Guanarteme
# sergiolearns.com/regresion-lineal-practica-con-r/ (ME2, tema 6)

pisos <- read.csv("pisos.csv")
sch <- pisos[pisos$zona == "Schamann", ]             # solo los pisos de Schamann
x <- sch$metros; y <- sch$euros; n <- length(y)
mod <- lm(y ~ x)
round(coef(summary(mod)), 4)                         # la recta clásica, para comparar

SSx <- sum((x - mean(x))^2)
beta_g <- coef(mod)[[2]]                             # pendiente de mínimos cuadrados
sigma2 <- 60^2                                       # varianza de los errores (conocida)

# Posteriori de la pendiente: priori N(8.25, 1^2)
beta0 <- 8.25; s0b <- 1^2
prec_b <- 1 / s0b + SSx / sigma2                     # se suman las precisiones
beta1 <- (beta0 / s0b + SSx * beta_g / sigma2) / prec_b
s1b <- 1 / prec_b
cat("SSx =", SSx, "  precisión de los datos =", round(SSx / sigma2, 3), "\n")
cat("beta | datos ~ N(", round(beta1, 3), ",", round(s1b, 3), ")   peso de la priori:", round((1 / s0b) / prec_b, 3), "\n")
cat("Intervalo creíble al 95 %:", round(qnorm(c(0.025, 0.975), beta1, sqrt(s1b)), 3), "\n")

# Contraste H0: beta <= 7 frente a H1: beta > 7
pi0 <- pnorm(7, beta0, sqrt(s0b)); p0 <- pnorm(7, beta1, sqrt(s1b))
cat("P(H0) a priori:", round(pi0, 3), "  a posteriori:", round(p0, 3),
    "  B01 =", round((p0 / (1 - p0)) / (pi0 / (1 - pi0)), 2), "\n")

# Predicción para un piso de 60 m2: hace falta la posteriori de alfa_xbar, priori N(650, 50^2)
alfa0 <- 650; s0a <- 50^2
prec_a <- 1 / s0a + n / sigma2
alfa1 <- (alfa0 / s0a + n * mean(y) / sigma2) / prec_a; s1a <- 1 / prec_a
x0 <- 60
m_pred <- alfa1 + beta1 * (x0 - mean(x))             # media de la predictiva
v_pred <- s1a + (x0 - mean(x))^2 * s1b + sigma2      # tres varianzas sumadas
cat("Predictiva en 60 m2: N(", round(m_pred, 1), ",", round(v_pred, 1), ")  al 95 %:",
    round(qnorm(c(0.025, 0.975), m_pred, sqrt(v_pred)), 1), "\n")

# Las tres curvas de la pendiente
curve(dnorm(x, beta1, sqrt(s1b)), 4, 11, lwd = 2, xlab = "beta", ylab = "Densidad")
curve(dnorm(x, beta_g, sqrt(sigma2 / SSx)), add = TRUE, lty = 2, lwd = 2)
curve(dnorm(x, beta0, sqrt(s0b)), add = TRUE, lty = 3, lwd = 2)
legend("topright", c("Priori", "Verosimilitud", "Posteriori"), lty = c(3, 2, 1), lwd = 2)
