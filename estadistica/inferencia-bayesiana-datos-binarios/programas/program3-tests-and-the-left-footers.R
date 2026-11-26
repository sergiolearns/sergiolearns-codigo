# Program 3: tests and the left-footers
# sergiolearns.com/en/bayesian-inference-binary-data-practice/

load("penalties.rdata")
n <- nrow(penalties); s <- sum(penalties$saved)

# --- 1. Simple hypotheses: H0: theta = 0.25 versus H1: theta = 0.40 ---
pi0 <- 0.5; pi1 <- 0.5                               # no prior preference
f0 <- dbinom(s, n, 0.25); f1 <- dbinom(s, n, 0.40)   # likelihood of the data under each value
p0 <- pi0 * f0 / (pi0 * f0 + pi1 * f1); p1 <- 1 - p0
round(c(f0 = f0, f1 = f1, p0 = p0, p1 = p1, B01 = f0 / f1, B10 = f1 / f0), 3)

# --- 2. One-sided test: H0: theta <= 0.25 versus H1: theta > 0.25 ---
alpha0 <- 3; beta0 <- 9; alpha1 <- alpha0 + s; beta1 <- beta0 + n - s
q0 <- pbeta(0.25, alpha0, beta0)                     # prior P(H0)
r0 <- pbeta(0.25, alpha1, beta1)                     # posterior P(H0)
round(c(prior_H0 = q0, post_H0 = r0, post_H1 = 1 - r0, B01 = (r0 / (1 - r0)) / (q0 / (1 - q0))), 4)

# --- 3. Right- and left-footers: the table ---
tab <- table(penalties$foot, penalties$saved)
tab
sR <- tab["right", "1"]; fR <- tab["right", "0"]     # saves and goals, right-footers
sL <- tab["left", "1"];  fL <- tab["left", "0"]      # saves and goals, left-footers

# --- 4. Two posteriors (uniform prior on both) and their difference, simulated ---
set.seed(2027)
N <- 100000
thetaR <- rbeta(N, 1 + sR, 1 + fR)
thetaL <- rbeta(N, 1 + sL, 1 + fL)
delta <- thetaR - thetaL
round(c(mean_R = mean(thetaR), mean_L = mean(thetaL), mean_delta = mean(delta),
        quantile(delta, c(0.025, 0.975)),
        prob_delta_pos = mean(delta > 0), prob_delta_10 = mean(delta > 0.10)), 3)

# --- 5. Prediction: 5 penalties from a right-footer and 5 from a left-footer ---
yR <- rbinom(N, 5, thetaR)                           # one simulated theta, one simulated shoot-out
yL <- rbinom(N, 5, thetaL)
round(rbind(right_foot = table(yR) / N, left_foot = table(yL) / N), 3)
round(mean(yR > yL), 3)

# --- 6. The plot ---
hist(delta, breaks = 40, freq = FALSE, main = "", xlab = "delta = thetaR - thetaL")
abline(v = 0, lty = 2)
