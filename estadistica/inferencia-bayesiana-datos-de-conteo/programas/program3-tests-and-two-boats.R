# Program 3: tests and two boats
# sergiolearns.com/en/bayesian-inference-count-data-practice/

load("trips.rdata")
s <- tapply(trips$sightings, trips$boat, sum)                # sightings per boat
n <- tapply(trips$sightings, trips$boat, length)             # trips per boat
h <- tapply(trips$hours, trips$boat, sum)                    # hours at sea per boat
round(rbind(sightings = s, trips = n, hours = h, per_trip = s / n, per_hour = s / h), 3)

# --- 1. Simple hypotheses for the Tasarte: H0: lambda = 3 versus H1: lambda = 4 ---
sT <- s["Tasarte"]; nT <- n["Tasarte"]
B01 <- (3 / 4)^sT * exp(-nT * (3 - 4))                       # Poisson likelihood ratio
p0 <- 0.5 * B01 / (0.5 * B01 + 0.5)                          # with prior probabilities 1/2 and 1/2
round(c(B01 = unname(B01), B10 = unname(1 / B01), p0 = unname(p0), p1 = unname(1 - p0)), 3)

# --- 2. One-sided test: H0: lambda <= 3 versus H1: lambda > 3 (prior Gamma(6, 2)) ---
pi0 <- pgamma(3, 6, 2); q0 <- pgamma(3, 6 + sT, 2 + nT)
round(c(prior_H0 = pi0, post_H0 = unname(q0), post_H1 = unname(1 - q0),
        B10 = unname(((1 - q0) / q0) / ((1 - pi0) / pi0))), 4)

# --- 3. Two boats, per trip and per hour (Jeffreys on both) ---
set.seed(2027)
N <- 100000
compare <- function(expoT, expoG) {                          # expo: what is added to beta
  lT <- rgamma(N, 0.5 + s["Tasarte"], expoT)
  lG <- rgamma(N, 0.5 + s["Guayedra"], expoG)
  c(rate_T = mean(lT), rate_G = mean(lG), prob_T_larger = mean(lT > lG),
    ratio = mean(lT / lG), quantile(lT / lG, c(0.025, 0.975)))
}
round(rbind(per_trip = compare(n["Tasarte"], n["Guayedra"]),
            per_hour = compare(h["Tasarte"], h["Guayedra"])), 3)

# --- 4. The plot: the difference in hourly rates ---
set.seed(2027)
delta <- rgamma(N, 0.5 + s["Tasarte"], h["Tasarte"]) - rgamma(N, 0.5 + s["Guayedra"], h["Guayedra"])
hist(delta, breaks = 40, freq = FALSE, main = "", xlab = "delta = hourly rate of the Tasarte - of the Guayedra")
abline(v = 0, lty = 2)
