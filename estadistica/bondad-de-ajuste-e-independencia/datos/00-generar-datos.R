# Cómo se generaron los ficheros de datos del tema (con semilla, para poder repetirlos)
# Los artículos usan los ficheros ya generados de esta carpeta; este script solo los documenta.

# ---- boletos.csv ----
set.seed(7)
franja <- sample(c("tarde", "noche", "madrugada"), 300, replace = TRUE, prob = c(.35, .40, .25))
pr <- list(tarde = c(.55, .33, .12), noche = c(.66, .27, .07), madrugada = c(.78, .19, .03))
premio <- sapply(franja, function(f) sample(c("nada", "pequeno", "grande"), 1, prob = pr[[f]]))
caseta <- sample(c("A", "B"), 300, replace = TRUE)
boletos <- data.frame(boleto = 1:300, franja = franja, caseta = caseta, premio = unname(premio))
write.csv(boletos, "boletos.csv", row.names = FALSE)
rm(franja, pr, premio, caseta, boletos)

# ---- fiestas.csv ----
set.seed(9)
edad <- sample(c("joven", "adulto", "mayor"), 240, replace = TRUE, prob = c(.4, .35, .25))
pa <- list(joven = c(.55, .30, .15), adulto = c(.35, .40, .25), mayor = c(.22, .33, .45))
actividad <- unname(sapply(edad, function(e) sample(c("verbena", "feria", "pasacalles"), 1, prob = pa[[e]])))
gasto <- round(rlnorm(240, 3, 0.5), 2)
while (any(duplicated(gasto))) gasto[duplicated(gasto)] <- gasto[duplicated(gasto)] + 0.01
fiestas <- data.frame(persona = 1:240, edad = edad, actividad = actividad, gasto = gasto)
write.csv(fiestas, "fiestas.csv", row.names = FALSE)
rm(edad, pa, actividad, gasto, fiestas)
