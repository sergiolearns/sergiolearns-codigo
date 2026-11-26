# Genera los ficheros de datos del tema (con su semilla, salen siempre los mismos)

# ---- Cómo usar este artículo
set.seed(505)
bateria <- data.frame(modo = factor(rep(c("eco", "max"), c(16, 14))),
                      horas = c(round(rnorm(16, 7.4, 0.9), 1), round(rnorm(14, 5.7, 1.1), 1)))
save(bateria, file = "bateria.rdata", ascii = TRUE)
