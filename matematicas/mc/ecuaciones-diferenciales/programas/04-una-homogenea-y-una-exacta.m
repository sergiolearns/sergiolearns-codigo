% Programa 4: una homogénea y una exacta
% Del artículo «Ecuaciones diferenciales de primer orden — práctica con MATLAB: dsolve, familias de curvas, campos de direcciones con quiver y ode45 (y la solución que no pasaba por su punto)»
% https://sergiolearns.com/ecuaciones-diferenciales-practica/

syms u(x)
u2 = dsolve(x*diff(u, x) == 1/u, u(1) == 2)    % la homogénea, ya con u = y/x
syms x y
P = 2*x*y + 3;  Q = x^2 + 4*y;                 % la exacta de la teoría
exacta = diff(P, y) - diff(Q, x)               % 0 si es exacta
F = x^2*y + 3*x + 2*y^2;                       % la F que construimos a mano
[diff(F, x) - P, diff(F, y) - Q]               % las dos tienen que dar 0
C = subs(F, [x y], [0 1])                      % la constante con y(0) = 1


fimplicit(@(x, y) x.^2.*y + 3*x + 2*y.^2 - 2, [-3 3 -3 3])
