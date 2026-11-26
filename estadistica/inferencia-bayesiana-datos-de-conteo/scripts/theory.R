# Code from: sergiolearns.com/en/bayesian-inference-count-data/

# ---- The trips of the Tasarte ----
x <- c(5, 2, 4, 6, 3, 4, 1, 5, 4, 3, 6, 5)
n <- length(x); s <- sum(x)
round(c(n = n, s = s, mean = mean(x), variance = var(x)), 3)

# ---- The Poisson model and its likelihood ----
observed <- table(factor(x, levels = 0:8))
expected <- round(n * dpois(0:8, mean(x)), 1)
rbind(observed, expected)
barplot(rbind(observed, expected), beside = TRUE, xlab = "sightings per trip", ylab = "trips")

# ---- The prior: the Gamma distribution · No information: the flat prior and Jeffreys ----
alpha0 <- 6; beta0 <- 2                             # the biologist's prior
round(c(mean = alpha0 / beta0, mode = (alpha0 - 1) / beta0, sd = sqrt(alpha0) / beta0), 3)
round(qgamma(c(0.025, 0.975), alpha0, beta0), 3)    # where lambda lies with probability 0.95

# ---- The posterior: Poisson-Gamma conjugacy ----
alpha1 <- alpha0 + s; beta1 <- beta0 + n
c(alpha1 = alpha1, beta1 = beta1)
curve(dgamma(x, alpha1, beta1), from = 0, to = 8, xlab = "lambda", ylab = "density")   # posterior
curve(dgamma(x, alpha0, beta0), add = TRUE, lty = 2)                                   # prior
curve(dgamma(x, s + 1, n), add = TRUE, lty = 3)                                        # likelihood, rescaled

# ---- Point estimates and the credible interval ----
hpd <- function(a, b, level = 0.95) {
  len <- function(p) qgamma(p + level, a, b) - qgamma(p, a, b)
  p <- optimize(len, c(0, 1 - level))$minimum
  qgamma(c(p, p + level), a, b)
}
round(c(mle = s / n, mean = alpha1 / beta1, median = qgamma(0.5, alpha1, beta1), mode = (alpha1 - 1) / beta1), 3)
tails <- qgamma(c(0.025, 0.975), alpha1, beta1); h <- hpd(alpha1, beta1)
round(rbind(equal_tails = c(tails, length = diff(tails)), hpd = c(h, length = diff(h))), 3)

# ---- The predictive distribution: the negative binomial ----
y <- 0:8
pred <- dnbinom(y, alpha1, beta1 / (beta1 + 1))
round(rbind(y = y, predictive = pred, poisson = dpois(y, alpha1 / beta1)), 3)
round(c(mean = alpha1 / beta1, variance = alpha1 / beta1 * (1 + 1 / beta1),
        none = pred[1], more_than_5 = 1 - pnbinom(5, alpha1, beta1 / (beta1 + 1))), 3)
plot(y, pred, type = "h", lwd = 3, xlab = "sightings on the next trip", ylab = "predictive")

# ---- The Bayesian test ----
lambda0 <- 3
pi0 <- pgamma(lambda0, alpha0, beta0); p0 <- pgamma(lambda0, alpha1, beta1)
B01 <- (p0 / (1 - p0)) / (pi0 / (1 - pi0))
round(c(pi0 = pi0, pi1 = 1 - pi0, p0 = p0, p1 = 1 - p0, B01 = B01, B10 = 1 / B01), 4)

# ---- The Bayesian test · How to read it ----
f0 <- lambda0^s * exp(-n * lambda0)                                   # likelihood at lambda0 = 3
m1 <- beta0^alpha0 / gamma(alpha0) * gamma(alpha0 + s) / (beta0 + n)^(alpha0 + s)   # likelihood averaged under H1
q0 <- 0.5 * f0 / (0.5 * f0 + 0.5 * m1)
round(c(p0 = q0, p1 = 1 - q0, B01 = f0 / m1), 3)

# ---- Two boats: comparing two rates ----
set.seed(2027)
N <- 100000
lambdaA <- rgamma(N, 0.5 + 48, 12)       # Tasarte: 48 sightings in 12 trips
lambdaB <- rgamma(N, 0.5 + 30, 10)       # Guayedra: 30 sightings in 10 trips
delta <- lambdaA - lambdaB
ratio <- lambdaA / lambdaB
round(c(mean = mean(delta), quantile(delta, c(0.025, 0.975)), prob_A_larger = mean(delta > 0)), 3)
round(c(mean = mean(ratio), quantile(ratio, c(0.025, 0.975))), 3)
hist(delta, breaks = 40, freq = FALSE, main = "", xlab = "delta = lambdaA - lambdaB")
abline(v = 0, lty = 2)

# ---- Waiting times: the exponential model ----
wait <- c(0.4, 1.1, 0.2, 0.7, 0.3, 0.9, 0.5, 0.2)        # hours until the first sighting
a <- 2 + length(wait); b <- 1 + sum(wait)
round(c(a = a, b = b, mle = length(wait) / sum(wait), mean_rate = a / b,
        mean_wait = b / (a - 1)), 3)
round(qgamma(c(0.025, 0.975), a, b), 3)

# ---- Try it in the R playground ----
alpha0 <- 6; beta0 <- 2            # prior; try 0.5 and 0 (Jeffreys) or 1 and 0 (flat)
n <- 12; s <- 48                   # data; try n <- 120; s <- 480
alpha1 <- alpha0 + s; beta1 <- beta0 + n
curve(dgamma(x, alpha1, beta1), 0, 8, lwd = 2, xlab = "lambda", ylab = "density")
if (beta0 > 0) curve(dgamma(x, alpha0, beta0), add = TRUE, lty = 2)
abline(v = s / n, lty = 3)
round(c(mean = alpha1 / beta1, mode = (alpha1 - 1) / beta1), 3)
round(qgamma(c(0.025, 0.975), alpha1, beta1), 3)
round(dnbinom(0:8, alpha1, beta1 / (beta1 + 1)), 3)
