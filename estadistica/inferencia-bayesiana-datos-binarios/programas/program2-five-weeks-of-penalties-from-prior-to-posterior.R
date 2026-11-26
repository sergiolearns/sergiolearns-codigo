# Program 2: five weeks of penalties, from prior to posterior
# sergiolearns.com/en/bayesian-inference-binary-data-practice/

# --- 1. The data ---
load("penalties.rdata")                       # creates the data frame "penalties"
str(penalties)
saves <- as.vector(tapply(penalties$saved, penalties$week, sum))        # saves in each week (as.vector drops the names)
taken <- as.vector(tapply(penalties$saved, penalties$week, length))     # penalties in each week

# --- 2. The coach's prior: mean 0.25 and mode 0.2 ---
alpha0 <- 3; beta0 <- 9

# --- 3. The update, week by week ---
alpha <- alpha0 + c(0, cumsum(saves))                 # the leading 0 is week 0: the prior
beta <- beta0 + c(0, cumsum(taken - saves))           # the ones she did NOT save are added to beta
evolution <- data.frame(week = 0:5, alpha, beta,
                        mean = alpha / (alpha + beta),
                        lower = qbeta(0.025, alpha, beta),   # qbeta accepts vectors of parameters
                        upper = qbeta(0.975, alpha, beta))
evolution$width <- evolution$upper - evolution$lower
round(evolution, 3)

# --- 4. The final posterior and its summaries ---
alpha1 <- alpha[6]; beta1 <- beta[6]
hpd <- function(a, b, level = 0.95) {
  len <- function(p) qbeta(p + level, a, b) - qbeta(p, a, b)
  p <- optimize(len, c(0, 1 - level))$minimum         # the shortest stretch with that probability
  qbeta(c(p, p + level), a, b)
}
round(c(mle = sum(saves) / sum(taken), mean = alpha1 / (alpha1 + beta1),
        median = qbeta(0.5, alpha1, beta1), mode = (alpha1 - 1) / (alpha1 + beta1 - 2)), 3)
round(rbind(equal_tails = qbeta(c(0.025, 0.975), alpha1, beta1), hpd = hpd(alpha1, beta1)), 3)

# --- 5. And with another prior? ---
priors <- rbind(coach = c(3, 9), uniform = c(1, 1), jeffreys = c(0.5, 0.5), stubborn = c(30, 90))
a <- priors[, 1] + sum(saves); b <- priors[, 2] + sum(taken - saves)
round(cbind(alpha1 = a, beta1 = b, mean = a / (a + b), lower = qbeta(0.025, a, b), upper = qbeta(0.975, a, b)), 3)

# --- 6. The plot: the mean and the interval for each week ---
plot(evolution$week, evolution$mean, ylim = c(0, 0.6), pch = 19, xlab = "week", ylab = "theta")
segments(evolution$week, evolution$lower, evolution$week, evolution$upper)
abline(h = sum(saves) / sum(taken), lty = 2)
