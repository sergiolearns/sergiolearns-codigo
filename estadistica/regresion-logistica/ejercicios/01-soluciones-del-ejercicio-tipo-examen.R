# Soluciones del ejercicio tipo examen
# Del artículo «Regresión logística — ejercicios tipo examen con R: quién renueva en el gimnasio (logit, efectos marginales y matriz de confusión)»
# https://sergiolearns.com/regresion-logistica-ejercicios/

# Datos: datos/gimnasio_train.csv y datos/gimnasio_test.csv (déjalos en tu carpeta de trabajo)
train <- read.csv("gimnasio_train.csv", stringsAsFactors = TRUE)
test  <- read.csv("gimnasio_test.csv", stringsAsFactors = TRUE)
str(train)

# ---- Solución del apartado 1 ----
summary(train)
logit1 <- glm(renueva ~ visitas + distancia + tarifa, data = train, family = binomial("logit"))
summary(logit1)

# ---- Solución del apartado 2 ----
round(cbind(OR = exp(coef(logit1)), exp(confint.default(logit1))), 3)

# ---- Solución del apartado 3 ----
library(mfx)
train <- read.csv("gimnasio_train.csv", stringsAsFactors = TRUE)
logit1 <- glm(renueva ~ visitas + distancia + tarifa, data = train, family = binomial("logit"))
logitmfx(logit1, data = train)

b  <- coef(logit1)
xm <- c(1, mean(train$visitas), mean(train$distancia), mean(train$tarifa == "Matinal"), mean(train$tarifa == "Total"))
pm <- plogis(sum(b * xm))
round(c(p = pm, visitas = unname(b["visitas"] * pm * (1 - pm)), distancia = unname(b["distancia"] * pm * (1 - pm))), 3)

# ---- Solución del apartado 4 ----
logit2 <- glm(renueva ~ visitas + distancia + tarifa + log(cuota) + edad, data = train, family = binomial("logit"))
round(coef(summary(logit2)), 4)
AIC(logit1); AIC(logit2)
anova(logit1, logit2, test = "Chisq")

# ---- Solución del apartado 5 ----
nueva <- data.frame(visitas = 10, distancia = 1.5, tarifa = "Total")
predict(logit1, nueva)
predict(logit1, nueva, type = "response")

# ---- Solución del apartado 6 ----
pred1 <- predict(logit1, newdata = test, type = "response")
clas1 <- ifelse(pred1 > 0.5, 1, 0)
table(test$renueva, clas1, dnn = c("observado", "predicho"))
pred2 <- predict(logit2, newdata = test, type = "response")
clas2 <- ifelse(pred2 > 0.5, 1, 0)
table(test$renueva, clas2, dnn = c("observado", "predicho"))
c(logit1 = 100 * mean(clas1 == test$renueva), logit2 = 100 * mean(clas2 == test$renueva))
mean(test$renueva)

# ---- Solución del bonus ----
probit1 <- glm(renueva ~ visitas + distancia + tarifa, data = train, family = binomial(link = "probit"))
round(coef(summary(probit1)), 4)
c(logit = AIC(logit1), probit = AIC(probit1))
predict(probit1, nueva, type = "response")
