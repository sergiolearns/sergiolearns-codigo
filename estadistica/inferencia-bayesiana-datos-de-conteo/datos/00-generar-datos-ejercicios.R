# Genera el fichero de datos de los ejercicios
set.seed(42)
parada <- rep(c("Teatro", "Tafira"), each = 10)
llenas <- rpois(20, ifelse(parada == "Teatro", 2.4, 1.3))
guaguas <- data.frame(dia = 1:20, parada, llenas)
save(guaguas, file = "guaguas.rdata", ascii = TRUE)
rm(list = ls())
