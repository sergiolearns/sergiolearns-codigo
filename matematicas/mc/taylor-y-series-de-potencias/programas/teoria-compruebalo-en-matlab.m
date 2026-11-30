% Compruébalo en MATLAB: el polinomio de grado 5 del seno
% Del artículo «Taylor y series de potencias — teoría con la calculadora del móvil, que calcula senos sumando, el error que se puede acotar y el radio hasta donde llega una serie (y el factorial que se me olvidó)»
% https://sergiolearns.com/taylor-y-series-de-potencias/

syms x
P5 = taylor(sin(x), x, 'Order', 6)
format long
aprox = double(subs(P5, x, 0.5))
exacto = sin(0.5)
format short
