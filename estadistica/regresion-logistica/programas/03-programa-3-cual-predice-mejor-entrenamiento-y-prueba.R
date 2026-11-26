# Programa 3: ¿cuál predice mejor? Entrenamiento y prueba
# Del artículo «Regresión logística — práctica con R: logit, probit y efectos marginales con el carné (y un modelo que acierta menos de lo que promete)»
# https://sergiolearns.com/regresion-logistica-practica/

carne <- read.csv("carne.csv", stringsAsFactors = TRUE)
set.seed(2027)                               # para que la partición sea siempre la misma
i <- sample(nrow(carne), 180)                # 180 filas al azar
train <- carne[i, ]
test  <- carne[-i, ]                         # las 60 que no han salido

m_a <- glm(aprueba ~ clases, data = train, family = binomial)
m_b <- glm(aprueba ~ clases + edad + autoescuela, data = train, family = binomial)

AIC(m_a, m_b)                                # explicativa: gana el menor
anova(m_a, m_b, test = "Chisq")

# Predictiva: probabilidades sobre test -> clase con umbral 0.5 -> matriz de confusión
p_a <- predict(m_a, newdata = test, type = "response")
p_b <- predict(m_b, newdata = test, type = "response")
c_a <- ifelse(p_a > 0.5, 1, 0)
c_b <- ifelse(p_b > 0.5, 1, 0)
table(test$aprueba, c_a, dnn = c("real", "pred"))
table(test$aprueba, c_b, dnn = c("real", "pred"))
c(aciertos_a = 100 * mean(c_a == test$aprueba), aciertos_b = 100 * mean(c_b == test$aprueba))

# Lo mismo sobre train, para comparar
c(train_a = 100 * mean(ifelse(fitted(m_a) > 0.5, 1, 0) == train$aprueba),
  train_b = 100 * mean(ifelse(fitted(m_b) > 0.5, 1, 0) == train$aprueba))
mean(test$aprueba)
