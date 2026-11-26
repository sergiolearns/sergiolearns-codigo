# Genera el fichero de datos de la práctica (se guarda en texto para poder abrirlo en el entorno de R de la web)
set.seed(26)
salidas <- data.frame(barco = rep(c("Tasarte", "Guayedra"), c(12, 10)),
                      mes = c(rep(c("mayo", "junio", "julio"), each = 4), rep(c("mayo", "junio", "julio"), c(3, 3, 4))),
                      horas = rep(c(3, 2), c(12, 10)),
                      avistamientos = c(5, 2, 4, 6, 3, 4, 1, 5, 4, 3, 6, 5, rpois(10, 3)))
save(salidas, file = "salidas.rdata", ascii = TRUE)
rm(list = ls())
