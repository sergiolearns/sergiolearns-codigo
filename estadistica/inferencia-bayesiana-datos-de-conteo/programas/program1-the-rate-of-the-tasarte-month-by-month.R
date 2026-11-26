# Program 1: the rate of the Tasarte, month by month
# sergiolearns.com/en/bayesian-inference-count-data-practice/

# --- 1. The Tasarte data, by month ---
load("trips.rdata")                                     # creates the data frame "trips"
str(trips)
tas <- trips[trips$boat == "Tasarte", ]                 # only the rows of the Tasarte
month <- factor(tas$month, levels = c("May", "June", "July"))   # calendar order, not alphabetical
seen <- as.vector(tapply(tas$sightings, month, sum))            # sightings in each month
made <- as.vector(tapply(tas$sightings, month, length))         # trips in each month
rbind(seen, made)

# --- 2. The prior and the update ---
alpha0 <- 6; beta0 <- 2
alpha <- alpha0 + c(0, cumsum(seen))                    # the events, to alpha
beta <- beta0 + c(0, cumsum(made))                      # the observations, to beta
evolution <- data.frame(upto = c("prior", "May", "June", "July"), alpha, beta,
                        mean = alpha / beta,
                        lower = qgamma(0.025, alpha, beta), upper = qgamma(0.975, alpha, beta))
evolution$width <- evolution$upper - evolution$lower
print(evolution, digits = 4)

# --- 3. The final posterior ---
alpha1 <- alpha[4]; beta1 <- beta[4]
hpd <- function(a, b, level = 0.95) {
  len <- function(p) qgamma(p + level, a, b) - qgamma(p, a, b)
  p <- optimize(len, c(0, 1 - level))$minimum
  qgamma(c(p, p + level), a, b)
}
round(c(mle = sum(seen) / sum(made), mean = alpha1 / beta1,
        median = qgamma(0.5, alpha1, beta1), mode = (alpha1 - 1) / beta1), 3)
round(rbind(equal_tails = qgamma(c(0.025, 0.975), alpha1, beta1), hpd = hpd(alpha1, beta1)), 3)

# --- 4. Other priors: Jeffreys, flat and a very confident one ---
priors <- rbind(biologist = c(6, 2), jeffreys = c(0.5, 0), flat = c(1, 0), stubborn = c(60, 20))
a <- priors[, 1] + sum(seen); b <- priors[, 2] + sum(made)
round(cbind(alpha1 = a, beta1 = b, mean = a / b, mode = (a - 1) / b,
            lower = qgamma(0.025, a, b), upper = qgamma(0.975, a, b)), 3)

# --- 5. The plot ---
curve(dgamma(x, alpha1, beta1), from = 0, to = 8, lwd = 2, xlab = "lambda", ylab = "density")
for (k in 1:3) curve(dgamma(x, alpha[k], beta[k]), add = TRUE, lty = k + 1)
