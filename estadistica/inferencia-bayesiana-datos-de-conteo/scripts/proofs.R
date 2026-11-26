# Code from: sergiolearns.com/en/bayesian-inference-count-data-proofs/

# ---- Proof 1: the maximum likelihood estimator of λ · Check it with R ----
x <- c(5, 2, 4, 6, 3, 4, 1, 5, 4, 3, 6, 5)
n <- length(x); s <- sum(x)
loglik <- function(lambda) sum(dpois(x, lambda, log = TRUE))       # factorials and all
optimize(loglik, c(0.1, 10), maximum = TRUE)$maximum
deriv1 <- function(lambda) s / lambda - n
round(c(deriv1(3), deriv1(4), deriv1(5)), 3)                       # positive, zero, negative

# ---- Proof 2: the Gamma is conjugate to the Poisson · Check it with R ----
alpha0 <- 6; beta0 <- 2
numerator <- function(l) sapply(l, function(z) prod(dpois(x, z))) * dgamma(l, alpha0, beta0)
const <- integrate(numerator, 0, 20, rel.tol = 1e-10)$value            # beyond 20 it is practically 0
lambda <- c(3, 3.5, 4, 4.5)
round(rbind(brute_force = numerator(lambda) / const,
            gamma_54_14 = dgamma(lambda, alpha0 + s, beta0 + n)), 3)

# ---- Proof 3: the posterior mean is a weighted average · Check it with R ----
w <- beta0 / (beta0 + n)
round(c(prior_weight = w, data_weight = 1 - w,
        blend = w * alpha0 / beta0 + (1 - w) * mean(x),
        post_mean = (alpha0 + s) / (beta0 + n)), 3)

# ---- Proof 4: the Jeffreys prior for the Poisson · Check it with R ----
set.seed(2027)
l <- 4
z <- rpois(200000, l)
score <- z / l - 1
round(c(var_score = var(score), formula = 1 / l), 3)
post <- rbind(biologist = c(6 + s, 2 + n), jeffreys = c(0.5 + s, n), flat = c(1 + s, n))
round(cbind(alpha1 = post[, 1], beta1 = post[, 2], mean = post[, 1] / post[, 2], mode = (post[, 1] - 1) / post[, 2]), 3)

# ---- Proof 5: the predictive is a negative binomial · Check it with R ----
alpha1 <- 54; beta1 <- 14; y <- 0:6
formula <- gamma(alpha1 + y) / (gamma(alpha1) * factorial(y)) * (beta1 / (beta1 + 1))^alpha1 * (1 / (beta1 + 1))^y
integral <- sapply(y, function(k) integrate(function(l) dpois(k, l) * dgamma(l, alpha1, beta1), 0, Inf)$value)
set.seed(2027)
sim <- rpois(100000, rgamma(100000, alpha1, beta1))
round(rbind(formula, dnbinom = dnbinom(y, alpha1, beta1 / (beta1 + 1)), integral,
            simulated = as.numeric(table(factor(sim, levels = y))) / 100000), 3)
round(c(mean_sim = mean(sim), var_sim = var(sim)), 3)

# ---- Proof 6: the Gamma is also conjugate to the exponential · Check it with R ----
wait <- c(0.4, 1.1, 0.2, 0.7, 0.3, 0.9, 0.5, 0.2)
a <- 2 + length(wait); b <- 1 + sum(wait)
num <- function(l) sapply(l, function(z) prod(dexp(wait, z))) * dgamma(l, 2, 1)
k <- integrate(num, 0, Inf)$value
l <- c(1, 2, 3)
round(rbind(brute_force = num(l) / k, gamma_10_5.3 = dgamma(l, a, b)), 3)
set.seed(2027)
round(c(formula = b / (a - 1), simulated = mean(1 / rgamma(100000, a, b)), one_over_mean = b / a), 3)

# ---- Try it in the R playground ----
alpha1 <- 54; beta1 <- 14             # try alpha1 <- 8; beta1 <- 2 (few data, same mean 4)
set.seed(1)
lambdas <- rgamma(6, alpha1, beta1)   # six possible rates, drawn from the posterior
round(lambdas, 2)
y <- 0:12
plot(y, dnbinom(y, alpha1, beta1 / (beta1 + 1)), type = "h", lwd = 6, col = "grey70", ylab = "probability")
for (l in lambdas) lines(y, dpois(y, l), lty = 2)
points(y, dnbinom(y, alpha1, beta1 / (beta1 + 1)), pch = 19)
c(mean = alpha1 / beta1, variance = alpha1 / beta1 * (1 + 1 / beta1))
