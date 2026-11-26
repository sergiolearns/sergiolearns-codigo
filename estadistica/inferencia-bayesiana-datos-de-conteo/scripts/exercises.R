# Code from: sergiolearns.com/en/bayesian-inference-count-data-exercises/

# ---- How to use this article ----
load("buses.rdata")     # creates the data frame "buses"
str(buses)

# ---- Exercise 2: the class group chat (12 points) ----
messages <- c(14, 19, 11, 17, 20, 15)

# ---- Exercise 3: two stops and a wait (12 points) ----
wait <- c(12, 4, 25, 9, 16, 3, 18)

# ---- Solutions · Exercise 1 ----
load("buses.rdata")
x <- buses$full
n <- length(x); s <- sum(x)
round(c(n = n, s = s, mle = s / n), 3)

# ---- Solutions · Exercise 1 ----
a <- s + 0.5; b <- n
round(c(a = a, b = b, mean = a / b), 3)
round(qgamma(c(0.025, 0.975), a, b), 3)

# ---- Solutions · Exercise 1 ----
lambda0 <- 2
z <- (mean(x) - lambda0) / sqrt(lambda0 / n)
round(c(z = z, p_value = 2 * (1 - pnorm(abs(z)))), 3)

# ---- Solutions · Exercise 1 ----
log_f0 <- s * log(lambda0) - n * lambda0
log_m1 <- lgamma(s + 2) - (s + 2) * log(n + 1)
B01 <- exp(log_f0 - log_m1)
p0 <- 0.5 * B01 / (0.5 * B01 + 0.5)
round(c(B01 = B01, p0 = p0, p1 = 1 - p0), 3)

# ---- Solutions · Exercise 2 ----
messages <- c(14, 19, 11, 17, 20, 15)
alpha0 <- 9; beta0 <- 0.75
alpha1 <- alpha0 + sum(messages); beta1 <- beta0 + length(messages)
round(c(alpha1 = alpha1, beta1 = beta1, mean = alpha1 / beta1,
        median = qgamma(0.5, alpha1, beta1), mode = (alpha1 - 1) / beta1), 3)
round(qgamma(c(0.025, 0.975), alpha1, beta1), 3)

# ---- Solutions · Exercise 2 ----
p1 <- beta1 / (beta1 + 1)
round(c(P_15 = dnbinom(15, alpha1, p1), P_more_than_20 = 1 - pnbinom(20, alpha1, p1),
        mean = alpha1 / beta1, variance = alpha1 / beta1 * (1 + 1 / beta1)), 3)
y <- 0:35
plot(y, dnbinom(y, alpha1, p1), type = "h", lwd = 3, xlab = "messages in the next hour", ylab = "predictive")

# ---- Solutions · Exercise 2 ----
p4 <- beta1 / (beta1 + 4)
round(c(mean = 4 * alpha1 / beta1, lower = qnbinom(0.025, alpha1, p4), upper = qnbinom(0.975, alpha1, p4),
        more_than_70 = 1 - pnbinom(70, alpha1, p4)), 3)
pi0 <- pgamma(14, alpha0, beta0); q0 <- pgamma(14, alpha1, beta1)
round(c(pi0 = pi0, p0 = q0, p1 = 1 - q0, B10 = ((1 - q0) / q0) / ((1 - pi0) / pi0)), 3)

# ---- Solutions · Exercise 3 ----
load("buses.rdata")
tot <- tapply(buses$full, buses$stop, sum)
days <- tapply(buses$full, buses$stop, length)
rbind(full = tot, days = days)

# ---- Solutions · Exercise 3 ----
set.seed(2027)
N <- 100000
lambdaE <- rgamma(N, 1 + 30, 1 + 10)
lambdaA <- rgamma(N, 1 + 16, 1 + 10)
delta <- lambdaE - lambdaA; ratio <- lambdaE / lambdaA
round(c(mean = mean(delta), quantile(delta, c(0.025, 0.975)), prob_pos = mean(delta > 0)), 3)
round(quantile(ratio, c(0.025, 0.975)), 3)
hist(delta, breaks = 40, freq = FALSE, main = "", xlab = "delta")
abline(v = 0, lty = 2)

# ---- Solutions · Exercise 3 ----
wait <- c(12, 4, 25, 9, 16, 3, 18)
a <- 1 + length(wait); b <- 10 + sum(wait)
round(c(a = a, b = b, mle = length(wait) / sum(wait), mean_rate = a / b, mean_wait = b / (a - 1)), 4)

# ---- Solutions · Exercise 3 ----
pred_dens <- function(y) a * b^a / (b + y)^(a + 1)
round(c(formula = (b / (b + 20))^a, integrating = integrate(pred_dens, 20, Inf)$value,
        with_exponential = exp(-20 * a / b)), 3)

# ---- Solutions · Bonus ----
round(c(n = length(wait), tau = sum(wait), mean = length(wait) / sum(wait)), 4)
round(qgamma(c(0.025, 0.975), length(wait), sum(wait)), 4)

# ---- What's wrong here? · Snippet 1: the posterior with Jeffreys ----
n <- 20; s <- 46
a <- s + 0.5; b <- n + 0.5
round(c(a = a, b = b, mean = a / b), 3)

# ---- What's wrong here? · Snippet 2: the credible interval ----
round(qgamma(c(0.025, 0.975), 46.5, scale = 20), 3)

# ---- What's wrong here? · Snippet 3: predicting the class group chat ----
round(c(P_more_than_20 = 1 - ppois(20, 15.556), prob_wrong = 1 - pnbinom(20, 105, 1 / 7.75)), 3)

# ---- Try it in the R playground ----
n <- 20; s <- 46; lambda0 <- 2        # try s <- 60 (mean 3) or n <- 200; s <- 460
a <- 2; b <- 1                        # prior under H1: Gamma(a, b); try a <- 20; b <- 10
log_f0 <- s * log(lambda0) - n * lambda0
log_m1 <- a * log(b) - lgamma(a) + lgamma(a + s) - (a + s) * log(b + n)
B01 <- exp(log_f0 - log_m1)
round(c(B01 = B01, p0 = B01 / (1 + B01)), 3)
curve(dgamma(x, a + s, b + n), 0, 5, lwd = 2, xlab = "lambda", ylab = "posterior under H1")
abline(v = lambda0, lty = 2)

# ---- For your script ----
# ---- Bayes for count data (Poisson-Gamma) ----
prior_gamma_mode <- function(m, mo) { b <- 1 / (m - mo); c(alpha = m * b, beta = b) }    # mean and mode
prior_gamma_sd <- function(m, d) c(alpha = m^2 / d^2, beta = m / d^2)                   # mean and standard deviation
hpd_gamma <- function(a, b, level = 0.95) {
  len <- function(p) qgamma(p + level, a, b) - qgamma(p, a, b)
  p <- optimize(len, c(0, 1 - level))$minimum
  qgamma(c(p, p + level), a, b)
}
bayes_gamma <- function(alpha0, beta0, n, s, level = 0.95) {    # Jeffreys: alpha0 = 0.5, beta0 = 0; flat: 1 and 0
  a <- alpha0 + s; b <- beta0 + n; tail <- (1 - level) / 2
  list(posterior = c(alpha = a, beta = b), mle = s / n, mean = a / b, median = qgamma(0.5, a, b),
       mode = if (a >= 1) (a - 1) / b else NA, credible = qgamma(c(tail, 1 - tail), a, b), hpd = hpd_gamma(a, b, level))
}
pred_nbin <- function(a, b, y, m = 1) dnbinom(y, a, b / (b + m))       # predictive of the total of m observations
test_gamma <- function(lambda0, alpha0, beta0, a, b) {                 # H0: lambda <= lambda0 (proper prior)
  pi0 <- pgamma(lambda0, alpha0, beta0); p0 <- pgamma(lambda0, a, b)
  c(pi0 = pi0, p0 = p0, p1 = 1 - p0, B01 = (p0 / (1 - p0)) / (pi0 / (1 - pi0)))
}
test_simple_pois <- function(l0, l1, n, s, pi0 = 0.5) {                # H0: lambda = l0; H1: lambda = l1
  B01 <- exp(s * log(l0 / l1) - n * (l0 - l1))
  p0 <- pi0 * B01 / (pi0 * B01 + 1 - pi0)
  c(p0 = p0, p1 = 1 - p0, B01 = B01)
}
test_point_pois <- function(l0, n, s, a, b, pi0 = 0.5) {               # H0: lambda = l0; H1: lambda != l0, Gamma(a, b)
  B01 <- exp(s * log(l0) - n * l0 - (a * log(b) - lgamma(a) + lgamma(a + s) - (a + s) * log(b + n)))
  p0 <- pi0 * B01 / (pi0 * B01 + 1 - pi0)
  c(p0 = p0, p1 = 1 - p0, B01 = B01)
}
two_rates <- function(a1, b1, a2, b2, N = 100000, seed = 2027) {
  set.seed(seed)
  l1 <- rgamma(N, a1, b1); l2 <- rgamma(N, a2, b2)
  c(mean_diff = mean(l1 - l2), quantile(l1 - l2, c(0.025, 0.975)), prob_pos = mean(l1 > l2), quantile(l1 / l2, c(0.025, 0.975)))
}
bayes_exp <- function(alpha0, beta0, times) {                          # exponential times with rate mu
  a <- alpha0 + length(times); b <- beta0 + sum(times)
  c(alpha = a, beta = b, mean_rate = a / b, mean_wait = b / (a - 1))
}

# ---- Usage ----
round(prior_gamma_sd(12, 4), 3)
round(unlist(bayes_gamma(0.5, 0, n = 20, s = 46)), 3)
round(pred_nbin(105, 6.75, 15), 3)
round(test_point_pois(2, 20, 46, 2, 1), 3)
round(two_rates(31, 11, 17, 11), 3)
round(bayes_exp(1, 10, c(12, 4, 25, 9, 16, 3, 18)), 4)
