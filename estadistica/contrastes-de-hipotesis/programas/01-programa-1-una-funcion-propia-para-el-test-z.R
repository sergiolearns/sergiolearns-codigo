# Programa 1: una función propia para el test z
# Del artículo «Contrastes de hipótesis — práctica con R: tu propia función para el test z, t.test, var.test y los bollos de dos hornos»
# https://sergiolearns.com/contrastes-de-hipotesis-practica/

contraste_z <- function(datos, mu0, sigma, alfa = 0.05, alternativa = "distinta") {
  # --- lo común a las tres alternativas ---
  n <- length(datos)
  media <- mean(datos)
  z <- (media - mu0) / (sigma / sqrt(n))         # estadístico observado
  # --- lo que cambia: valor crítico, decisión y p-valor ---
  if (alternativa == "distinta") {                # H1: mu != mu0, dos colas
    critico <- qnorm(1 - alfa / 2)                # alfa/2 en cada cola
    rechaza <- abs(z) >= critico
    p <- 2 * (1 - pnorm(abs(z)))
  } else if (alternativa == "menor") {            # H1: mu < mu0, cola izquierda
    critico <- qnorm(alfa)
    rechaza <- z <= critico
    p <- pnorm(z)
  } else if (alternativa == "mayor") {            # H1: mu > mu0, cola derecha
    critico <- qnorm(1 - alfa)
    rechaza <- z >= critico
    p <- 1 - pnorm(z)
  } else {
    stop("alternativa debe ser \"distinta\", \"menor\" o \"mayor\"")   # mejor parar que dar un número falso
  }
  list(n = n, media = media, z = z, critico = critico, p_valor = p, rechaza = rechaza)
}

barras <- c(248.1, 239.7, 250.5, 238.7, 242.6, 253.4, 248.6, 241.5,
            255.1, 251.3, 248.7, 246.4, 252.4, 237.6, 256.0, 243.4)
res <- contraste_z(barras, mu0 = 250, sigma = 6, alternativa = "menor")
round(unlist(res), 3)
# las tres alternativas, una al lado de otra
sapply(c("distinta", "menor", "mayor"),
       function(a) round(unlist(contraste_z(barras, 250, 6, alternativa = a)), 3))
