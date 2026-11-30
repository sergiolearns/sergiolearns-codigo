% Programa 3: el campo de direcciones con quiver
% Del artículo «Ecuaciones diferenciales de primer orden — práctica con MATLAB: dsolve, familias de curvas, campos de direcciones con quiver y ode45 (y la solución que no pasaba por su punto)»
% https://sergiolearns.com/ecuaciones-diferenciales-practica/

f = @(x, y) x - y;                         % la ecuación: y' = x - y
[X, Y] = meshgrid(-3:0.5:3, -3:0.5:3);     % la rejilla
S = f(X, Y);                               % la pendiente en cada punto
L = sqrt(1 + S.^2);                        % para que todas midan lo mismo
quiver(X, Y, 1./L, S./L, 0.4)              % el campo (0.4: flechas cortas)
hold on
for y0 = [-2 1 3]
    [xs, ys] = ode45(f, [0 3], y0);        % la solución que empieza en (0, y0)
    plot(xs, ys)
end
hold off
axis([-3 3 -3 3])
