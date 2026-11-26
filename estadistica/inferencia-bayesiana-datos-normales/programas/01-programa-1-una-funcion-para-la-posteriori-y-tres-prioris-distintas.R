# Programa 1: una función para la posteriori y tres prioris distintas
# sergiolearns.com/inferencia-bayesiana-datos-normales-practica-con-r/ (ME2, tema 5)

avenida <- c(28, 31, 26, 30, 27, 33, 29, 25, 30, 28, 32, 29)   # minutos

# Posteriori de la media con varianza conocida y priori N(mu0, sigma02)
posteriori <- function(datos, sigma2, mu0 = 0, sigma02 = Inf, nc = 0.95) {
  n <- length(datos); xbar <- mean(datos)
  prec0 <- 1 / sigma02                 # precisión de la priori (0 si es plana)
  precd <- n / sigma2                  # precisión de los datos
  w <- prec0 / (prec0 + precd)         # peso de la priori
  mu1 <- w * mu0 + (1 - w) * xbar      # media a posteriori
  sigma12 <- 1 / (prec0 + precd)       # varianza a posteriori
  ic <- qnorm(c((1 - nc) / 2, (1 + nc) / 2), mu1, sqrt(sigma12))   # intervalo creíble
  list(mu1 = mu1, sigma12 = sigma12, peso = w, ic = ic)
}

mapa <- posteriori(avenida, sigma2 = 9, mu0 = 26, sigma02 = 2^2)
veterano <- posteriori(avenida, sigma2 = 9, mu0 = 30, sigma02 = 0.5^2)
plana <- posteriori(avenida, sigma2 = 9)                       # sin priori: sigma02 = Inf

res <- rbind(mapa = unlist(mapa), veterano = unlist(veterano), plana = unlist(plana))
round(res, 3)

# Las tres posterioris en el mismo gráfico
curve(dnorm(x, veterano$mu1, sqrt(veterano$sigma12)), 25, 33, lwd = 2, lty = 2,
      xlab = "mu", ylab = "Densidad")
curve(dnorm(x, mapa$mu1, sqrt(mapa$sigma12)), add = TRUE, lwd = 2)
curve(dnorm(x, plana$mu1, sqrt(plana$sigma12)), add = TRUE, lwd = 2, lty = 3)
legend("topleft", c("Mapa", "Veterano", "Plana"), lty = c(1, 2, 3), lwd = 2)
