# Funciones para tu script
# Del artículo «Contrastes de hipótesis — ejercicios tipo examen con R: las dos amasadoras del obrador, un test desarrollado en papel y su chuletario»
# https://sergiolearns.com/contrastes-de-hipotesis-ejercicios/

# ---- Contrastes de hipótesis: funciones del tema -------------------------------

# Test z para una media con sigma conocida (o n grande, con sigma = sd(datos))
contraste_z <- function(datos, mu0, sigma, alfa = 0.05, alternativa = "distinta") {
  n <- length(datos); media <- mean(datos)
  z <- (media - mu0) / (sigma / sqrt(n))
  if (alternativa == "distinta") {
    critico <- qnorm(1 - alfa / 2); rechaza <- abs(z) >= critico; p <- 2 * (1 - pnorm(abs(z)))
  } else if (alternativa == "menor") {
    critico <- qnorm(alfa); rechaza <- z <= critico; p <- pnorm(z)
  } else if (alternativa == "mayor") {
    critico <- qnorm(1 - alfa); rechaza <- z >= critico; p <- 1 - pnorm(z)
  } else stop("alternativa debe ser \"distinta\", \"menor\" o \"mayor\"")
  list(n = n, media = media, z = z, critico = critico, p_valor = p, rechaza = rechaza)
}

# Test ji cuadrado para una varianza (normal). Vale con datos o con n y s2 resumidos
contraste_var <- function(sigma0_2, datos = NULL, n = length(datos), s2 = var(datos),
                          alfa = 0.05, alternativa = "distinta") {
  q <- (n - 1) * s2 / sigma0_2; cola <- pchisq(q, df = n - 1)
  p <- switch(alternativa, distinta = 2 * min(cola, 1 - cola), menor = cola, mayor = 1 - cola,
              stop("alternativa debe ser \"distinta\", \"menor\" o \"mayor\""))
  list(q = q, gl = n - 1, p_valor = p, rechaza = p < alfa)
}

# Test t para una media a partir de los datos resumidos (n, media, s)
contraste_t_resumen <- function(n, media, s, mu0, alfa = 0.05, alternativa = "distinta") {
  t <- (media - mu0) / (s / sqrt(n)); cola <- pt(t, df = n - 1)
  p <- switch(alternativa, distinta = 2 * min(cola, 1 - cola), menor = cola, mayor = 1 - cola,
              stop("alternativa debe ser \"distinta\", \"menor\" o \"mayor\""))
  list(t = t, gl = n - 1, p_valor = p, rechaza = p < alfa)
}

# Potencia del test z unilateral para una media verdadera mu, y tamaño muestral
potencia_z <- function(mu, mu0, sigma, n, alfa = 0.05) {
  pnorm(qnorm(alfa) + abs(mu0 - mu) / (sigma / sqrt(n)))      # vale para las dos colas unilaterales
}
n_potencia <- function(delta, sigma, alfa = 0.05, potencia = 0.90, bilateral = FALSE) {
  za <- qnorm(1 - if (bilateral) alfa / 2 else alfa)
  ceiling(round(((za + qnorm(potencia)) * sigma / delta)^2, 8))   # round: evita 24.0000001 -> 25
}

# Recorrido completo de dos muestras independientes: normalidad, varianzas y el test t que toca
dos_muestras <- function(x, y, alfa = 0.05, alternativa = "two.sided") {
  sh <- c(shapiro.test(x)$p.value, shapiro.test(y)$p.value)
  vt <- var.test(x, y)
  iguales <- vt$p.value >= alfa                               # no se rechaza la igualdad de varianzas
  tt <- t.test(x, y, var.equal = iguales, alternative = alternativa)
  list(p_shapiro = sh, F = unname(vt$statistic), p_varianzas = vt$p.value, varianzas_iguales = iguales,
       test = tt$method, t = unname(tt$statistic), gl = unname(tt$parameter), p_valor = tt$p.value,
       intervalo = as.numeric(tt$conf.int))
}

# ---- Comprobación con los ejercicios del tema -----------------------------------
load("../datos/obrador.rdata")
a <- cruasanes$peso[cruasanes$maquina == "A"]; b <- cruasanes$peso[cruasanes$maquina == "B"]
r <- dos_muestras(a, b, alternativa = "less")
round(c(F = r$F, p_var = r$p_varianzas, t = r$t, gl = r$gl, p = r$p_valor), 3)   # 0.640 0.425 -2.180 28 0.019
r$test
round(unlist(contraste_t_resumen(25, 497.2, 6.5, 500, alternativa = "menor")), 3)   # t -2.154, p 0.021
round(unlist(contraste_var(25, n = 25, s2 = 6.5^2, alternativa = "mayor")), 3)      # q 40.560, p 0.019
round(potencia_z(497, 500, 5, 25), 3)                                               # 0.912
n_potencia(3, 5)                                                                    # 24
