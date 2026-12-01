% Programa 4: Lagrange, con números y con un dibujo
% Del artículo «Extremos y optimización — práctica con MATLAB: la caja más barata, el hessiano en un bucle y Lagrange en un dibujo (y las raíces complejas que me asustaron)»
% https://sergiolearns.com/extremos-y-optimizacion-practica/

syms x y z lam
[lam0, x0, y0] = solve(y - lam == 0, x - 2*lam == 0, x + 2*y - 8 == 0)   % la etiqueta
area = x0*y0
C = 4*x*y + 2*x*z + 2*y*z;          % la caja: coste
g = x*y*z;                          % y restricción (= 16)
gC = subs(gradient(C, [x y z]), [x y z], [2 2 4])'
gg = subs(gradient(g, [x y z]), [x y z], [2 2 4])'
lambda = gC ./ gg                   % tres cocientes iguales: gradientes paralelos
fcontour(x*y, [-3 3 -3 3])          % curvas de nivel de f = x y
hold on
fimplicit(x^2 + y^2 - 8, [-3 3 -3 3])   % la restricción
plot([2 -2], [2 -2], 'r*')          % candidatos con f = 4
plot([2 -2], [-2 2], 'bo')          % candidatos con f = -4
axis equal
title('xy sobre la circunferencia x^2 + y^2 = 8')
