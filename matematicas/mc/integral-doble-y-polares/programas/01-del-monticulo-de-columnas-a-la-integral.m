% Programa 1: del montículo de columnas a la integral
% Del artículo «Integral doble y en polares — práctica con MATLAB: columnas que se vuelven integral, regiones dibujadas, los dos órdenes y una cardioide con tangentes (y el límite que puse en número)»
% https://sergiolearns.com/integral-doble-y-polares-practica/

f = @(x, y) 3 - x.^2/8 - y.^2/4;     % altura del montículo (m)
for n = [2 4 8 16]
    dx = 4/n; dy = 2/n;              % lados de cada trocito
    xc = dx/2:dx:4; yc = dy/2:dy:2;  % centros de los trocitos
    [X, Y] = meshgrid(xc, yc);       % todos los centros a la vez
    S = sum(sum(f(X, Y)))*dx*dy;     % suma de alturas por la base
    fprintf('%2d x %2d columnas: %.4f m^3\n', n, n, S)
end
syms x y
V = int(int(3 - x^2/8 - y^2/4, y, 0, 2), x, 0, 4)
