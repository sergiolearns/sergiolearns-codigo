# Programa 2: una muestra de un fichero (normalidad, media y varianza)
# Del artículo «Contrastes de hipótesis — práctica con R: tu propia función para el test z, t.test, var.test y los bollos de dos hornos»
# https://sergiolearns.com/contrastes-de-hipotesis-practica/

hornada <- read.csv("../datos/hornada.csv")           # separador coma, decimales con punto
str(hornada)                                 # ¿28 filas? ¿peso numérico?
table(hornada$horno)                         # tamaños de cada grupo
electrico <- hornada$peso[hornada$horno == "electrico"]   # solo los del horno eléctrico
round(c(n = length(electrico), media = mean(electrico), s = sd(electrico)), 3)

# 1) normalidad: gráfico y test
qqnorm(electrico); qqline(electrico)
shapiro.test(electrico)

# 2) media: H0: mu = 80 frente a H1: mu != 80
t.test(electrico, mu = 80)

# 3) varianza: H0: sigma^2 = 4 frente a H1: sigma^2 != 4
contraste_var <- function(datos, sigma0_2, alfa = 0.05) {
  n <- length(datos)
  q <- (n - 1) * var(datos) / sigma0_2              # estadístico: chi2(n - 1) bajo H0
  cola <- pchisq(q, df = n - 1)                     # cola izquierda
  c(q = q, inf = qchisq(alfa / 2, n - 1), sup = qchisq(1 - alfa / 2, n - 1),
    p_valor = 2 * min(cola, 1 - cola))              # bilateral: doble de la cola pequeña
}
round(contraste_var(electrico, sigma0_2 = 4), 3)
