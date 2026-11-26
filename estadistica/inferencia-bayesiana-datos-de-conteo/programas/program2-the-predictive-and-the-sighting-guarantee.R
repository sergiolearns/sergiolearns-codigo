# Program 2: the predictive and the sighting guarantee
# sergiolearns.com/en/bayesian-inference-count-data-practice/

alpha1 <- 54; beta1 <- 14                      # the posterior from program 1

# --- 1. One trip: negative binomial ---
y <- 0:8
pred1 <- dnbinom(y, alpha1, beta1 / (beta1 + 1))
round(rbind(y, pred1, cumulative = cumsum(pred1)), 3)

# --- 2. A weekend: the total of 3 trips ---
m <- 3
p3 <- beta1 / (beta1 + m)                      # prob changes: beta1 / (beta1 + m)
round(c(mean = m * alpha1 / beta1, variance = m * alpha1 / beta1 * (1 + m / beta1),
        lower = qnbinom(0.025, alpha1, p3), upper = qnbinom(0.975, alpha1, p3),
        more_than_15 = 1 - pnbinom(15, alpha1, p3)), 3)

# --- 3. Check by simulating in two steps ---
set.seed(2027)
N <- 100000
lambda <- rgamma(N, alpha1, beta1)             # step 1: one possible rate per simulation
y1 <- rpois(N, lambda)                         # step 2: a trip with that rate
y3 <- rpois(N, m * lambda)                     # ... or the total of 3 trips
round(c(zero = mean(y1 == 0), mean_1 = mean(y1), var_1 = var(y1),
        mean_3 = mean(y3), var_3 = var(y3), more_than_15 = mean(y3 > 15)), 3)

# --- 4. The guarantee: trips with no sightings among the 40 in August ---
refunds <- rbinom(N, 40, exp(-lambda))         # with rate lambda, P(zero) = exp(-lambda)
round(c(mean = mean(refunds), quantile(refunds, c(0.025, 0.975)),
        none = mean(refunds == 0), three_or_more = mean(refunds >= 3)), 3)
barplot(table(factor(refunds, levels = 0:6)) / N, xlab = "refunds in 40 trips", ylab = "probability")
