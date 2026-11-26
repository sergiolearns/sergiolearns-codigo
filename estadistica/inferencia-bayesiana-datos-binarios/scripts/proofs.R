# Code from: sergiolearns.com/en/bayesian-inference-binary-data-proofs/

# ---- Proof 1: the maximum likelihood estimator of θ · Check it with R ----
n <- 20; s <- 8
loglik <- function(theta) s * log(theta) + (n - s) * log(1 - theta)
optimize(loglik, c(0, 1), maximum = TRUE)$maximum       # the maximum, found numerically
deriv1 <- function(theta) s / theta - (n - s) / (1 - theta)
round(c(deriv1(0.3), deriv1(0.4), deriv1(0.5)), 3)       # positive, zero, negative

# ---- Proof 2: the Beta is conjugate to the binomial · Check it with R ----
alpha0 <- 3; beta0 <- 9; n <- 20; s <- 8
numerator <- function(theta) theta^s * (1 - theta)^(n - s) * dbeta(theta, alpha0, beta0)
const <- integrate(numerator, 0, 1)$value
theta <- c(0.2, 0.3, 0.4, 0.5)
round(rbind(brute_force = numerator(theta) / const,
            beta_11_21 = dbeta(theta, alpha0 + s, beta0 + n - s)), 3)

# ---- Proof 3: the posterior mean is a weighted average · Check it with R ----
w <- (alpha0 + beta0) / (alpha0 + beta0 + n)
round(c(prior_weight = w, data_weight = 1 - w,
        blend = w * alpha0 / (alpha0 + beta0) + (1 - w) * s / n,
        post_mean = (alpha0 + s) / (alpha0 + beta0 + n)), 3)

# ---- Proof 4: under squared loss, the estimator is the mean · Check it with R ----
alpha1 <- 11; beta1 <- 21
loss2 <- function(d) integrate(function(th) (th - d)^2 * dbeta(th, alpha1, beta1), 0, 1)$value
optimize(loss2, c(0, 1))$minimum                           # where the minimum is
round(c(minimum = loss2(alpha1 / (alpha1 + beta1)),
        variance = alpha1 * beta1 / ((alpha1 + beta1)^2 * (alpha1 + beta1 + 1)),
        at_mle = loss2(0.4)), 5)

# ---- Proof 5: under absolute loss, the estimator is the median · Check it with R ----
loss1 <- function(d) integrate(function(th) abs(th - d) * dbeta(th, alpha1, beta1), 0, 1)$value
round(c(minimum_at = optimize(loss1, c(0, 1))$minimum,
        median = qbeta(0.5, alpha1, beta1),
        cdf_there = pbeta(qbeta(0.5, alpha1, beta1), alpha1, beta1)), 3)

# ---- Proof 6: the Beta-Binomial predictive · Check it with R ----
m <- 6; y <- 0:m
formula <- choose(m, y) * beta(alpha1 + y, beta1 + m - y) / beta(alpha1, beta1)
integral <- sapply(y, function(k) integrate(function(th) dbinom(k, m, th) * dbeta(th, alpha1, beta1), 0, 1)$value)
set.seed(2027)
sim <- rbinom(100000, m, rbeta(100000, alpha1, beta1))
round(rbind(formula, integral, simulated = as.numeric(table(factor(sim, levels = y))) / 100000), 3)

# ---- Proof 7: the Jeffreys prior for Bernoulli data · Check it with R ----
set.seed(2027)
th <- 0.3
x <- rbinom(200000, 1, th)
score <- x / th - (1 - x) / (1 - th)
round(c(var_score = var(score), formula = 1 / (th * (1 - th))), 3)
priors <- rbind(coach = c(3, 9), uniform = c(1, 1), jeffreys = c(0.5, 0.5))
post <- cbind(alpha1 = priors[, 1] + s, beta1 = priors[, 2] + n - s)
round(cbind(post, mean = post[, 1] / rowSums(post)), 3)

# ---- Try it in the R playground ----
alpha0 <- 3; beta0 <- 9; n <- 20; s <- 8         # change the prior or the data
alpha1 <- alpha0 + s; beta1 <- beta0 + n - s
num <- function(th) th^s * (1 - th)^(n - s) * dbeta(th, alpha0, beta0)
k <- integrate(num, 0, 1)$value
curve(num(x) / k, 0, 1, lwd = 6, col = "grey80", xlab = "theta", ylab = "posterior")
curve(dbeta(x, alpha1, beta1), add = TRUE, lwd = 2)                     # on top, the Beta
d <- seq(0.05, 0.95, by = 0.01)
p2 <- sapply(d, function(z) integrate(function(th) (th - z)^2 * dbeta(th, alpha1, beta1), 0, 1)$value)
p1 <- sapply(d, function(z) integrate(function(th) abs(th - z) * dbeta(th, alpha1, beta1), 0, 1)$value)
c(mean = d[which.min(p2)], median = d[which.min(p1)])
