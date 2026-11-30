% Programa 3: sumar una serie hasta ver si se frena
% Del artículo «Taylor y series de potencias — práctica con MATLAB: polinomios que se pegan al seno, un error que se mide punto a punto y un seno programado como el de la calculadora (y el Order que no es el grado)»
% https://sergiolearns.com/taylor-y-series-de-potencias-practica/

% Parte 1: la serie de e^x en x = 2
n = 0:20;
terminos = 2.^n ./ factorial(n);   % 2^n/n!, elemento a elemento
S = cumsum(terminos);              % S(m) = suma de los m primeros términos
S([1 3 5 9 13 21])                 % las sumas con 1, 3, 5, 9, 13 y 21 términos
e2 = exp(2)

% Parte 2: el radio de la serie de (x - 1)^k/(k*2^k)
syms k
a = 1/(k*2^k);                          % el coeficiente a_k
L = limit(subs(a, k, k + 1)/a, k, Inf)  % lim de a_(k+1)/a_k
R = 1/L

% Parte 3: la integral de e^(-x^2) entre 0 y 0.5 con cuatro términos
k = 0:3;
c = (-1).^k ./ (factorial(k) .* (2*k + 1));   % (-1)^k / (k!(2k+1))
terminos = c .* 0.5.^(2*k + 1)                % cada término ya integrado
aprox = sum(terminos)
format long
aprox = sum(terminos)
q = integral(@(x) exp(-x.^2), 0, 0.5)         % la de MATLAB, numérica
format short
