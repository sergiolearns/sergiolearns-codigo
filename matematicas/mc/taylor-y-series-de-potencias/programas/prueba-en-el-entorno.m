% Pruébalo en el entorno de MATLAB: polinomio, error y cota
% Del artículo «Taylor y series de potencias — práctica con MATLAB: polinomios que se pegan al seno, un error que se mide punto a punto y un seno programado como el de la calculadora (y el Order que no es el grado)»
% https://sergiolearns.com/taylor-y-series-de-potencias-practica/

syms x
f = exp(x);
n = 3;                                   % grado
a = 0;                                   % centro
P = taylor(f, x, a, 'Order', n + 1)      % el polinomio de grado n
x0 = 0.5;
aprox = double(subs(P, x, x0))
error_real = abs(exp(x0) - aprox)
cota = 2*x0^(n+1)/factorial(n+1)        % M = 2 porque e^0.5 < 2
