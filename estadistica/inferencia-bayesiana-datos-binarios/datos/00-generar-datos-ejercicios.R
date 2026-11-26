# Genera el fichero de datos de los ejercicios
set.seed(13)
sesion <- rep(1:4, each = 10)
estado <- rep(rep(c("descansada", "cansada"), each = 5), 4)
canasta <- rbinom(40, 1, ifelse(estado == "descansada", 0.8, 0.55))
tiros <- data.frame(sesion, estado, canasta)
save(tiros, file = "tiros.rdata", ascii = TRUE)
rm(list = ls())
