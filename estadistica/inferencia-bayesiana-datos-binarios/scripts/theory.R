# Code from: sergiolearns.com/en/bayesian-inference-binary-data/

# ---- Nayra's penalties ----
x <- c(0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 1)
n <- length(x); s <- sum(x)
c(n = n, s = s, proportion = s / n)

# ---- The likelihood and the maximum likelihood estimate ----
lik <- function(theta) theta^s * (1 - theta)^(n - s)
curve(lik, from = 0, to = 1, xlab = "theta", ylab = "likelihood")
mle <- optimize(lik, c(0, 1), maximum = TRUE)$maximum
round(mle, 3)
c(at_mle = lik(mle), at_025 = lik(0.25))
round(lik(mle) / lik(0.25), 3)

# ---- Choosing the prior · No information: the Jeffreys prior ----
alpha0 <- 3; beta0 <- 9                         # the coach's prior
round(c(mean = alpha0 / (alpha0 + beta0),
        mode = (alpha0 - 1) / (alpha0 + beta0 - 2),
        sd = sqrt(alpha0 * beta0 / ((alpha0 + beta0)^2 * (alpha0 + beta0 + 1)))), 3)
round(qbeta(c(0.025, 0.975), alpha0, beta0), 3)  # where theta lies with probability 0.95

# ---- The posterior: Beta-Binomial conjugacy ----
alpha1 <- alpha0 + s; beta1 <- beta0 + n - s
c(alpha1 = alpha1, beta1 = beta1)
curve(dbeta(x, alpha1, beta1), from = 0, to = 1, xlab = "theta", ylab = "density")   # posterior
curve(dbeta(x, alpha0, beta0), add = TRUE, lty = 2)                                  # prior
curve(dbeta(x, s + 1, n - s + 1), add = TRUE, lty = 3)                               # likelihood, rescaled

# ---- Point estimation: one loss, one estimator ----
post_mean <- alpha1 / (alpha1 + beta1)
post_median <- qbeta(0.5, alpha1, beta1)
post_mode <- (alpha1 - 1) / (alpha1 + beta1 - 2)
round(c(mle = s / n, mean = post_mean, median = post_median, mode = post_mode), 3)

# ---- The credible interval: equal tails and HPD ----
ci_tails <- qbeta(c(0.025, 0.975), alpha1, beta1)
hpd <- function(a, b, level = 0.95) {
  len <- function(p) qbeta(p + level, a, b) - qbeta(p, a, b)   # length of the stretch starting at quantile p
  p <- optimize(len, c(0, 1 - level))$minimum                  # the p that makes it shortest
  qbeta(c(p, p + level), a, b)
}
ci_hpd <- hpd(alpha1, beta1)
round(rbind(equal_tails = c(ci_tails, length = diff(ci_tails)),
            hpd = c(ci_hpd, length = diff(ci_hpd))), 3)

# ---- The predictive distribution: what will happen in the next penalties ----
m <- 6; y <- 0:m
pred <- choose(m, y) * beta(alpha1 + y, beta1 + m - y) / beta(alpha1, beta1)
round(rbind(y = y, predictive = pred, cumulative = cumsum(pred)), 3)
round(c(sum = sum(pred), mean = sum(y * pred), at_least_3 = sum(pred[y >= 3])), 3)
plot(y, pred, type = "h", lwd = 3, xlab = "saves in 6 penalties", ylab = "predictive")

# ---- The Bayesian test: the probability of a hypothesis ----
theta0 <- 0.25
pi0 <- pbeta(theta0, alpha0, beta0); pi1 <- 1 - pi0     # prior
p0 <- pbeta(theta0, alpha1, beta1);  p1 <- 1 - p0       # posterior
B01 <- (p0 / p1) / (pi0 / pi1)
round(c(pi0 = pi0, pi1 = pi1, p0 = p0, p1 = p1, B01 = B01, B10 = 1 / B01), 3)

# ---- Two proportions: simulating two betas ----
set.seed(2027)
N <- 100000
thetaA <- rbeta(N, 1 + 14, 1 + 6)      # Airam: 14 goals, 6 misses
thetaB <- rbeta(N, 1 + 9, 1 + 9)       # Yeray: 9 goals, 9 misses
delta <- thetaA - thetaB
round(c(mean = mean(delta), quantile(delta, c(0.025, 0.975)), prob_A_better = mean(delta > 0)), 3)
hist(delta, breaks = 40, freq = FALSE, main = "", xlab = "delta = thetaA - thetaB")
abline(v = 0, lty = 2)

# ---- Try it in the R playground ----
alpha0 <- 3; beta0 <- 9           # prior: try 1 and 1 (uniform) or 0.5 and 0.5 (Jeffreys)
n <- 20; s <- 8                   # data: try n <- 200; s <- 80
alpha1 <- alpha0 + s; beta1 <- beta0 + n - s
curve(dbeta(x, alpha1, beta1), 0, 1, lwd = 2, xlab = "theta", ylab = "density")
curve(dbeta(x, alpha0, beta0), add = TRUE, lty = 2)
abline(v = s / n, lty = 3)
round(c(mean = alpha1 / (alpha1 + beta1), median = qbeta(0.5, alpha1, beta1)), 3)
round(qbeta(c(0.025, 0.975), alpha1, beta1), 3)
round(1 - pbeta(0.25, alpha1, beta1), 3)
