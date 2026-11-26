# Cómo se generaron los ficheros de datos del tema (con semilla, para poder repetirlos)
# Los artículos usan los ficheros ya generados de esta carpeta; este script solo los documenta.

# ---- hornada.csv ----
set.seed(67)
lena <- round(rnorm(15, 82.5, 4.2), 1); electrico <- round(rnorm(13, 79.2, 1.7), 1)
hornada <- data.frame(id = 1:28, horno = rep(c("lena", "electrico"), c(15, 13)), peso = c(lena, electrico))
set.seed(3); hornada <- hornada[sample(28), ]; hornada$id <- 1:28; rownames(hornada) <- NULL
write.csv(hornada, "hornada.csv", row.names = FALSE)

# ---- obrador.rdata ----
set.seed(72); A <- round(rnorm(14, 61.5, 2.7), 1); B <- round(rnorm(16, 63.3, 2.9), 1)
cruasanes <- data.frame(maquina = rep(c("A", "B"), c(14, 16)), peso = c(A, B))
set.seed(9); cruasanes <- cruasanes[sample(30), ]; rownames(cruasanes) <- NULL
set.seed(13); normal <- round(rnorm(12, 24, 2.2), 1); eco <- round(normal + rnorm(12, 0.8, 1.1), 1)
horneado <- data.frame(bandeja = 1:12, normal = normal, eco = eco)
save(cruasanes, horneado, file = "obrador.rdata", ascii = TRUE)
rm(A, B, normal, eco, cruasanes, horneado)
