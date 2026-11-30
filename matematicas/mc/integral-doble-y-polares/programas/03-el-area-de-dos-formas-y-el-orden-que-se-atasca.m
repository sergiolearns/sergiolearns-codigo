% Programa 3: el área de dos formas y el orden que se atasca
% Del artículo «Integral doble y en polares — práctica con MATLAB: columnas que se vuelven integral, regiones dibujadas, los dos órdenes y una cardioide con tangentes (y el límite que puse en número)»
% https://sergiolearns.com/integral-doble-y-polares-practica/

syms x y
fplot(x^2, [0 1.2])
hold on
fplot(sqrt(x), [0 1.2])
hold off
legend('y = x^2', 'y = sqrt(x)')


syms x y
A1 = int(int(1, y, x^2, sqrt(x)), x, 0, 1)    % tira vertical: dy dx
A2 = int(int(1, x, y^2, sqrt(y)), y, 0, 1)    % tira horizontal: dx dy


I1 = integral2(@(x, y) exp(y.^2), 0, 1, @(x) x, 1)    % y de x a 1, x de 0 a 1
I2 = integral2(@(y, x) exp(y.^2), 0, 1, 0, @(y) y)    % x de 0 a y, y de 0 a 1
exacto = (exp(1) - 1)/2
