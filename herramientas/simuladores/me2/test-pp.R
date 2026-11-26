set.seed(104)
j <- function(x) paste0("[", paste(format(x, digits = 15), collapse = ","), "]")
bb <- sapply(1:40, function(i) { a <- runif(1, .5, 30); b <- runif(1, .5, 30); n <- sample(0:100, 1); x <- sample(0:n, 1); t <- runif(1, .05, .95); a1 <- a + x; b1 <- b + n - x
  k <- 0:10; pr <- choose(10, k) * beta(a1 + k, b1 + 10 - k) / beta(a1, b1)
  sprintf('{"a":%.15g,"b":%.15g,"n":%d,"x":%d,"t":%.15g,"lo":%.15g,"hi":%.15g,"med":%.15g,"d":%.15g,"p":%.15g,"pred":%s}', a, b, n, x, t, qbeta(.025, a1, b1), qbeta(.975, a1, b1), qbeta(.5, a1, b1), dbeta(t, a1, b1), pbeta(t, a1, b1), j(pr)) })
gp <- sapply(1:40, function(i) { a <- runif(1, .5, 40); b <- runif(1, .2, 20); n <- sample(0:60, 1); s <- sample(0:(n * 8), 1); a1 <- a + s; b1 <- b + n; t <- runif(1, .3, 2) * a1 / b1
  pr <- dnbinom(0:12, size = a1, prob = b1 / (b1 + 1))
  sprintf('{"a":%.15g,"b":%.15g,"n":%d,"s":%d,"t":%.15g,"lo":%.15g,"hi":%.15g,"med":%.15g,"d":%.15g,"p":%.15g,"pred":%s}', a, b, n, s, t, qgamma(.025, a1, b1), qgamma(.975, a1, b1), qgamma(.5, a1, b1), dgamma(t, a1, b1), pgamma(t, a1, b1), j(pr)) })
nn <- sapply(1:30, function(i) { m0 <- runif(1, -20, 80); n0 <- runif(1, .2, 30); sg <- runif(1, .5, 20); n <- sample(0:80, 1); xb <- runif(1, -20, 80); n1 <- n0 + n; m1 <- (n0 * m0 + n * xb) / n1; s1 <- sg / sqrt(n1)
  sprintf('{"m0":%.15g,"n0":%.15g,"sigma":%.15g,"n":%d,"xb":%.15g,"m1":%.15g,"s1":%.15g,"lo":%.15g,"hi":%.15g}', m0, n0, sg, n, xb, m1, s1, qnorm(.025, m1, s1), qnorm(.975, m1, s1)) })
cat(paste0('@@{"bb":[', paste(bb, collapse = ","), '],"gp":[', paste(gp, collapse = ","), '],"nn":[', paste(nn, collapse = ","), ']}'), "\n")
