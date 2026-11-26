# Soluciones de los ejercicios tipo examen
# Del artículo «Bondad de ajuste e independencia — ejercicios tipo examen con R: el dado de la barra, las consumiciones y la encuesta de las fiestas (con chuletario)»
# https://sergiolearns.com/bondad-de-ajuste-e-independencia-ejercicios/

# ---- Solución del ejercicio 1 ----
dado <- c(21, 22, 19, 24, 23, 41)
equilibrado <- chisq.test(dado)                 # probabilidades iguales por defecto
equilibrado
qchisq(0.95, df = 5)

round(equilibrado$residuals, 3)                 # (O - E) / sqrt(E)

cargado <- c(rep(3/20, 5), 1/4)                 # suma 1
sum(cargado)
ajuste <- chisq.test(dado, p = cargado)
ajuste$expected
ajuste

# ---- Solución del ejercicio 2 ----
consumiciones <- 0:6
personas <- c(38, 30, 24, 14, 8, 4, 2)
n <- sum(personas)
lambda <- sum(consumiciones * personas) / n
round(lambda, 3)
round(n * c(dpois(0:5, lambda), 1 - ppois(5, lambda)), 3)     # 0, 1, ..., 5 y "6 o más"

obs <- c(personas[1:4], sum(personas[5:7]))                   # 0, 1, 2, 3 y "4 o más"
prob <- c(dpois(0:3, lambda), 1 - ppois(3, lambda))
esp <- n * prob
round(rbind(obs, esp, aporta = (obs - esp)^2 / esp), 3)

chi_obs <- sum((obs - esp)^2 / esp)
gl <- length(obs) - 1 - 1
round(c(chi_obs = chi_obs, gl = gl, frontera = qchisq(0.95, gl), p_valor = 1 - pchisq(chi_obs, gl)), 3)
round(c(media = lambda, varianza = var(rep(consumiciones, personas))), 3)

chisq.test(obs, p = prob)$p.value

# ---- Solución del ejercicio 3 ----
fiestas <- read.csv("../datos/fiestas.csv")
str(fiestas)
summary(fiestas$gasto)
shapiro.test(fiestas$gasto)
par(mfrow = c(1, 2))
qqnorm(fiestas$gasto, main = "gasto"); qqline(fiestas$gasto)
lg <- log(fiestas$gasto)                          # para 3.2
qqnorm(lg, main = "log(gasto)"); qqline(lg)

round(c(media = mean(lg), s = sd(lg)), 3)
shapiro.test(lg)

ks.test(lg, "pnorm", 3, 0.5)

ks.test(lg, "pnorm", mean(lg), sd(lg))$p.value

# ---- Solución del bonus ----
fiestas$edad <- factor(fiestas$edad, levels = c("joven", "adulto", "mayor"))
fiestas$actividad <- factor(fiestas$actividad, levels = c("verbena", "feria", "pasacalles"))
tabla <- table(fiestas$edad, fiestas$actividad)
addmargins(tabla)
round(100 * prop.table(tabla, 1), 1)              # porcentajes por fila
indep <- chisq.test(tabla)
indep
round(indep$expected, 2)
round(indep$stdres, 2)
