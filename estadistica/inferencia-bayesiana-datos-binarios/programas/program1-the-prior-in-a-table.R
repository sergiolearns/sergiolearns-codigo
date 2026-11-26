# Program 1: the prior in a table
# sergiolearns.com/en/bayesian-inference-binary-data-practice/

# --- 1. The prior: possible values of theta and their probability ---
theta <- seq(0.3, 0.7, by = 0.1)
prior <- c(0.10, 0.25, 0.35, 0.20, 0.10)
sum(prior)                                    # must be 1: otherwise it is not a distribution

# --- 2. The data and the likelihood of each value ---
n <- 12; s <- 9
lik <- dbinom(s, n, theta)                    # P(9 out of 12) under each theta: a vector of 5 numbers

# --- 3. Bayes row by row ---
product <- prior * lik
predictive <- sum(product)                    # P(9 out of 12) averaged over the prior
posterior <- product / predictive
tab <- cbind(theta, prior, lik, product, posterior, cumulative = cumsum(posterior))
round(tab, 3)

# --- 4. Summaries before and after ---
dmean <- function(prob) sum(theta * prob)                     # mean of a discrete distribution
dsd <- function(prob) sqrt(sum((theta - dmean(prob))^2 * prob))
round(c(predictive = predictive,
        prior_mean = dmean(prior), prior_sd = dsd(prior),
        post_mean = dmean(posterior), post_sd = dsd(posterior),
        prob_at_least_06 = sum(posterior[theta >= 0.6])), 3)

# --- 5. Predictive for the next 5 shots ---
m <- 5; y <- 0:m
pred <- sapply(y, function(k) sum(dbinom(k, m, theta) * posterior))    # one binomial per row, averaged
round(rbind(y, pred, cumulative = cumsum(pred)), 3)

# --- 6. The plot: prior and posterior side by side ---
barplot(rbind(prior, posterior), beside = TRUE, names.arg = theta,
        legend.text = c("Prior", "Posterior"), xlab = "theta", ylab = "Probability")
