% Programa 5: lineales con dsolve y comparadas con ode45
% Del artículo «Ecuaciones diferenciales de primer orden — práctica con MATLAB: dsolve, familias de curvas, campos de direcciones con quiver y ode45 (y la solución que no pasaba por su punto)»
% https://sergiolearns.com/ecuaciones-diferenciales-practica/

syms y(x)
l1 = dsolve(diff(y, x) + 2*y == 4, y(0) == 0)       % factor integrante e^(2x)
l2 = dsolve(diff(y, x) + 2*x*y == x, y(0) == 1)     % factor integrante e^(x^2)
[xs, ys] = ode45(@(x, y) x - 2*x*y, [0 2], 1);      % la misma l2, con números
ys(end)                                             % y(2) según ode45
double(subs(l2, x, 2))                              % y(2) según la fórmula
