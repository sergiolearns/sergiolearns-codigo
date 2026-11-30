% Soluciones de los ejercicios, comprobadas en MATLAB
% Del artículo «Ecuaciones diferenciales de primer orden — ejercicios tipo examen con curvas de pendiente dada, una exacta, una homogénea y una botella que se calienta (y la constante que sumé donde no tocaba)»
% https://sergiolearns.com/ecuaciones-diferenciales-ejercicios/

syms y(x)
p1 = dsolve(diff(y, x) == 3*x^2*y)
syms T(t)
p6 = dsolve(diff(T, t) == 0.2*(24 - T), T(0) == 4)
T5 = 24 - 20*exp(-1)
syms x
p3 = simplify(diff(2/(1 - x^2), x) - x*(2/(1 - x^2))^2)
p5 = simplify(diff(3*x - x*log(x), x) - (3*x - x*log(x) - x)/x)
