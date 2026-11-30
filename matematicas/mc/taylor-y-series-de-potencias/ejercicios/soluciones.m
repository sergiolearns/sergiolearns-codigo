% Soluciones de los ejercicios, comprobadas en MATLAB
% Del artículo «Taylor y series de potencias — ejercicios tipo examen con una fracción que se aproxima en papel, un grado que hay que elegir y un intervalo que se decide en los extremos (y el centro que se me quedó fuera)»
% https://sergiolearns.com/taylor-y-series-de-potencias-ejercicios/

syms x k
P1 = taylor(exp(2*x), x, 'Order', 4)          % pregunta 1
P2 = taylor(1/x, x, 2, 'Order', 3);           % pregunta 2
aprox2 = double(subs(P2, x, 2.1))
a = k^2/5^k;                                  % pregunta 4: el coeficiente
L = limit(subs(a, k, k + 1)/a, k, Inf)
q6 = integral(@(t) 1./(1 + t.^4), 0, 0.5)     % pregunta 6, numérica
