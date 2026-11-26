# Programa 1: la priori en una tabla
# sergiolearns.com/inferencia-bayesiana-datos-binarios-practica/

# --- 1. La priori: valores posibles de theta y su probabilidad ---
theta <- seq(0.3, 0.7, by = 0.1)
priori <- c(0.10, 0.25, 0.35, 0.20, 0.10)
sum(priori)                                   # tiene que dar 1: si no, no es una distribución

# --- 2. Los datos y la verosimilitud de cada valor ---
n <- 12; s <- 9
veros <- dbinom(s, n, theta)                  # P(9 de 12) con cada theta: un vector de 5 números

# --- 3. Bayes fila a fila ---
producto <- priori * veros
predictiva <- sum(producto)                   # P(9 de 12) promediada con la priori
posteriori <- producto / predictiva
tabla <- cbind(theta, priori, veros, producto, posteriori, acumulada = cumsum(posteriori))
round(tabla, 3)

# --- 4. Resúmenes antes y después ---
media <- function(prob) sum(theta * prob)                     # media de una distribución discreta
desv <- function(prob) sqrt(sum((theta - media(prob))^2 * prob))
round(c(predictiva = predictiva,
        media_priori = media(priori), desv_priori = desv(priori),
        media_post = media(posteriori), desv_post = desv(posteriori),
        prob_al_menos_06 = sum(posteriori[theta >= 0.6])), 3)

# --- 5. Predictiva de los próximos 5 tiros ---
m <- 5; y <- 0:m
pred <- sapply(y, function(k) sum(dbinom(k, m, theta) * posteriori))   # una binomial por fila, promediadas
round(rbind(y, pred, acumulada = cumsum(pred)), 3)

# --- 6. El dibujo: priori y posteriori lado a lado ---
barplot(rbind(priori, posteriori), beside = TRUE, names.arg = theta,
        legend.text = c("A priori", "A posteriori"), xlab = "theta", ylab = "Probabilidad")
