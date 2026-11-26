# Code from: sergiolearns.com/en/bayesian-inference-binary-data-exercises/

# ---- How to use this article ----
load("shots.rdata")     # creates the data frame "shots"
str(shots)

# ---- Bonus (4 points) ----
misses <- c(0, 1, 0, 0, 2, 0, 1, 0)

# ---- Solutions · Exercise 1 ----
load("shots.rdata")
x <- shots$basket
n <- length(x); s <- sum(x)
round(c(n = n, s = s, mle = s / n), 3)

# ---- Solutions · Exercise 1 ----
alpha0 <- 7; beta0 <- 3
alpha1 <- alpha0 + s; beta1 <- beta0 + n - s
round(c(alpha1 = alpha1, beta1 = beta1, mean = alpha1 / (alpha1 + beta1),
        mode = (alpha1 - 1) / (alpha1 + beta1 - 2)), 3)

# ---- Solutions · Exercise 1 ----
mle <- s / n
ci <- mle + c(-1, 1) * qnorm(0.975) * sqrt(mle * (1 - mle) / n)
cib <- qbeta(c(0.025, 0.975), alpha1, beta1)
round(rbind(confidence = c(ci, length = diff(ci)), credible = c(cib, length = diff(cib))), 3)

# ---- Solutions · Exercise 1 ----
m <- 4; y <- 0:m
pred <- choose(m, y) * beta(alpha1 + y, beta1 + m - y) / beta(alpha1, beta1)
round(rbind(y, pred, cumulative = cumsum(pred)), 3)
plot(y, pred, type = "h", lwd = 3, xlab = "baskets in 4 shots", ylab = "predictive")

# ---- Solutions · Exercise 2 ----
n <- 40; s <- 27
a <- 0.5 + s; b <- 0.5 + n - s
hpd <- function(a, b, level = 0.95) {
  len <- function(p) qbeta(p + level, a, b) - qbeta(p, a, b)
  p <- optimize(len, c(0, 1 - level))$minimum
  qbeta(c(p, p + level), a, b)
}
round(c(a = a, b = b, median = qbeta(0.5, a, b)), 3)
tails <- qbeta(c(0.025, 0.975), a, b); h <- hpd(a, b)
round(rbind(equal_tails = c(tails, length = diff(tails)), hpd = c(h, length = diff(h))), 4)

# ---- Solutions · Exercise 2 ----
pi0 <- pbeta(0.6, 0.5, 0.5); p0 <- pbeta(0.6, a, b)
B01 <- (p0 / (1 - p0)) / (pi0 / (1 - pi0))
round(c(pi0 = pi0, pi1 = 1 - pi0, p0 = p0, p1 = 1 - p0, B01 = B01, B10 = 1 / B01), 3)

# ---- Solutions · Exercise 2 ----
f0 <- dbinom(s, n, 0.6); f1 <- dbinom(s, n, 0.75)
q0 <- 0.7 * f0 / (0.7 * f0 + 0.3 * f1)
round(c(f0 = f0, f1 = f1, B01 = f0 / f1, p0 = q0, p1 = 1 - q0, post_odds = q0 / (1 - q0)), 3)

# ---- Solutions · Exercise 3 ----
load("shots.rdata")
tab <- table(shots$state, shots$basket)
tab

# ---- Solutions · Exercise 3 ----
set.seed(2027)
N <- 100000
thetaR <- rbeta(N, 1 + 15, 1 + 5)
thetaT <- rbeta(N, 1 + 11, 1 + 9)
delta <- thetaR - thetaT
round(c(mean = mean(delta), quantile(delta, c(0.025, 0.975)), prob_pos = mean(delta > 0)), 3)
hist(delta, breaks = 40, freq = FALSE, main = "", xlab = "delta")
abline(v = 0, lty = 2)

# ---- Solutions · Exercise 3 ----
pred_at_least <- function(a, b, m, k) { y <- k:m; sum(choose(m, y) * beta(a + y, b + m - y) / beta(a, b)) }
round(c(rested = pred_at_least(16, 6, 5, 4), tired = pred_at_least(12, 10, 5, 4)), 3)

# ---- Solutions · Bonus ----
misses <- c(0, 1, 0, 0, 2, 0, 1, 0)
n <- length(misses); tt <- sum(misses)
a <- 1 + n; b <- 1 + tt
round(c(n = n, t = tt, a = a, b = b, mean = a / (a + b)), 3)
round(qbeta(c(0.025, 0.975), a, b), 3)

# ---- What's wrong here? · Snippet 1: Dácil's posterior ----
n <- 40; s <- 26
alpha1 <- 7 + s
beta1 <- 3 + n
round(c(alpha1 = alpha1, beta1 = beta1, mean = alpha1 / (alpha1 + beta1)), 3)

# ---- What's wrong here? · Snippet 2: the credible interval ----
round(pbeta(c(0.025, 0.975), 33, 17), 3)

# ---- What's wrong here? · Snippet 3: predicting the 4 shots ----
y <- 0:4
round(dbinom(y, 4, 0.66), 3)

# ---- Try it in the R playground ----
a <- 33; b <- 17            # Dácil's posterior; try a <- 5; b <- 3 (few data)
m <- 4; y <- 0:m
predictive <- choose(m, y) * beta(a + y, b + m - y) / beta(a, b)
binomial <- dbinom(y, m, a / (a + b))
round(rbind(y, predictive, binomial), 3)
barplot(rbind(predictive, binomial), beside = TRUE, names.arg = y, legend.text = TRUE)
c(sum = sum(predictive), mean = sum(y * predictive), m_times_mean = m * a / (a + b))

# ---- For your script ----
# ---- Bayes for binary data (Beta-Binomial) ----
prior_mean_mode <- function(m, mo) {              # Beta with that mean and that mode
  alpha <- m * (1 - 2 * mo) / (m - mo)
  c(alpha = alpha, beta = alpha * (1 - m) / m)
}
prior_mean_sd <- function(m, d) {                 # Beta with that mean and that standard deviation
  k <- m * (1 - m) / d^2 - 1
  c(alpha = m * k, beta = (1 - m) * k)
}
hpd_beta <- function(a, b, level = 0.95) {        # shortest credible interval
  len <- function(p) qbeta(p + level, a, b) - qbeta(p, a, b)
  p <- optimize(len, c(0, 1 - level))$minimum
  qbeta(c(p, p + level), a, b)
}
bayes_beta <- function(alpha0, beta0, n, s, level = 0.95) {
  a <- alpha0 + s; b <- beta0 + n - s
  tail <- (1 - level) / 2
  list(posterior = c(alpha = a, beta = b), mle = s / n,
       mean = a / (a + b), median = qbeta(0.5, a, b),
       mode = if (a > 1 && b > 1) (a - 1) / (a + b - 2) else NA,
       credible = qbeta(c(tail, 1 - tail), a, b), hpd = hpd_beta(a, b, level),
       prior_weight = (alpha0 + beta0) / (alpha0 + beta0 + n))
}
pred_betabin <- function(a, b, m) {               # predictive for m future trials
  y <- 0:m
  data.frame(y, pred = choose(m, y) * beta(a + y, b + m - y) / beta(a, b))
}
test_beta <- function(theta0, alpha0, beta0, a, b) {       # H0: theta <= theta0
  pi0 <- pbeta(theta0, alpha0, beta0); p0 <- pbeta(theta0, a, b)
  c(pi0 = pi0, p0 = p0, p1 = 1 - p0, B01 = (p0 / (1 - p0)) / (pi0 / (1 - pi0)))
}
test_simple <- function(theta0, theta1, n, s, pi0 = 0.5) {        # H0: theta = theta0; H1: theta = theta1
  f0 <- dbinom(s, n, theta0); f1 <- dbinom(s, n, theta1)
  p0 <- pi0 * f0 / (pi0 * f0 + (1 - pi0) * f1)
  c(p0 = p0, p1 = 1 - p0, B01 = f0 / f1)
}
two_proportions <- function(a1, b1, a2, b2, N = 100000, seed = 2027) {
  set.seed(seed)
  delta <- rbeta(N, a1, b1) - rbeta(N, a2, b2)
  c(mean = mean(delta), quantile(delta, c(0.025, 0.975)), prob_pos = mean(delta > 0))
}

# ---- Usage ----
round(prior_mean_mode(0.7, 0.75), 3)
r <- bayes_beta(7, 3, n = 40, s = 26)
round(unlist(r), 3)
round(pred_betabin(33, 17, 4)$pred, 3)
round(test_beta(0.6, 7, 3, 33, 17), 3)
round(two_proportions(16, 6, 12, 10), 3)
