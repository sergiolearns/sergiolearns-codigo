# Soluciones de los ejercicios tipo examen
# Del artículo «Contrastes de hipótesis — ejercicios tipo examen con R: las dos amasadoras del obrador, un test desarrollado en papel y su chuletario»
# https://sergiolearns.com/contrastes-de-hipotesis-ejercicios/

# ---- Solución del ejercicio 1 ----
load("../datos/obrador.rdata")                                  # carga cruasanes y horneado
str(cruasanes)                                         # 30 filas, maquina y peso
a <- cruasanes$peso[cruasanes$maquina == "A"]          # pesos de la máquina A
b <- cruasanes$peso[cruasanes$maquina == "B"]          # pesos de la máquina B
round(c(nA = length(a), mediaA = mean(a), sA = sd(a), nB = length(b), mediaB = mean(b), sB = sd(b)), 3)
shapiro.test(a)
shapiro.test(b)

round(c(varA = var(a), varB = var(b), F = var(a) / var(b)), 3)
round(qf(c(0.025, 0.975), df1 = 13, df2 = 15), 3)      # fronteras de la región crítica
var.test(a, b)

t.test(a, b, var.equal = TRUE, alternative = "less")   # H1: media de A menor que la de B

t.test(a, b, var.equal = TRUE)                         # bilateral: trae el intervalo de dos lados

# ---- Solución del ejercicio 2 ----
t_obs <- (497.2 - 500) / (6.5 / sqrt(25))
round(c(t_obs = t_obs, frontera = qt(0.05, df = 24), p_valor = pt(t_obs, df = 24)), 3)

q_obs <- 24 * 6.5^2 / 25
round(c(q_obs = q_obs, frontera = qchisq(0.95, df = 24), p_valor = 1 - pchisq(q_obs, df = 24)), 3)

frontera <- 500 + qnorm(0.05) * 5 / sqrt(25)
potencia <- pnorm((frontera - 497) / (5 / sqrt(25)))
round(c(frontera = frontera, potencia = potencia, beta = 1 - potencia), 3)

n_min <- ((qnorm(0.95) + qnorm(0.90)) * 5 / 3)^2
c(n_exacto = round(n_min, 3), n = ceiling(n_min))

# ---- Solución del bonus ----
load("../datos/obrador.rdata")
d <- horneado$eco - horneado$normal                    # una diferencia por bandeja
d
round(c(media_d = mean(d), s_d = sd(d)), 3)
shapiro.test(d)$p.value                                # normalidad de las diferencias
t.test(horneado$eco, horneado$normal, paired = TRUE, alternative = "greater")
