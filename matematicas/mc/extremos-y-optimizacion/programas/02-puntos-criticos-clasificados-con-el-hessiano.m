% Programa 2: puntos críticos clasificados con el hessiano
% Del artículo «Extremos y optimización — práctica con MATLAB: la caja más barata, el hessiano en un bucle y Lagrange en un dibujo (y las raíces complejas que me asustaron)»
% https://sergiolearns.com/extremos-y-optimizacion-practica/

syms x y
f = x^3 - 3*x + y^2;
xs = solve(diff(f, x) == 0, x)   % de fx = 0: las x de los puntos críticos
ys = solve(diff(f, y) == 0, y)   % de fy = 0: la y
H = hessian(f, [x y])            % la matriz hessiana, con x e y dentro
for k = 1:numel(xs)              % un punto crítico en cada vuelta
    Hk = double(subs(H, [x y], [xs(k) ys]));   % la hessiana en ese punto, en números
    D = det(Hk);                 % el discriminante fxx*fyy - fxy^2
    if D > 0 && Hk(1,1) > 0
        tipo = 'mínimo relativo';
    elseif D > 0 && Hk(1,1) < 0
        tipo = 'máximo relativo';
    elseif D < 0
        tipo = 'punto de silla';
    else
        tipo = 'el criterio no decide';
    end
    fprintf('(%g, %g): D = %g, fxx = %g -> %s\n', double(xs(k)), double(ys), D, Hk(1,1), tipo)
end
fsurf(f, [-2 2 -2 2])
hold on
plot3([1 -1], [0 0], [-2 2], 'r.', 'MarkerSize', 25)   % los dos puntos críticos sobre la superficie
title('x^3 - 3x + y^2 y sus puntos críticos')
