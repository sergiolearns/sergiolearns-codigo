% Pruébalo en el entorno de MATLAB (práctica)
% Del artículo «Integrales y técnicas de integración — práctica con MATLAB: la distancia desde las lecturas del móvil, primitivas comprobadas y la familia F(x) + C (y el C que no era cero)»
% https://sergiolearns.com/integrales-y-tecnicas-de-integracion-practica/
t = 0:10:60;
v = [0 2.4 3.8 4.7 5.2 5.5 5.7];
d = trapz(t, v)
syms x C
s = int(6 - 6*exp(-x/20), x) + C;
C0 = solve(subs(s, x, 0) == 0, C)
exacta = double(subs(s, x, 60) - subs(s, x, 0))
