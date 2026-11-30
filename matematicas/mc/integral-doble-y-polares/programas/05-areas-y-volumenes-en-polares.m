% Programa 5: áreas y volúmenes en polares
% Del artículo «Integral doble y en polares — práctica con MATLAB: columnas que se vuelven integral, regiones dibujadas, los dos órdenes y una cardioide con tangentes (y el límite que puse en número)»
% https://sergiolearns.com/integral-doble-y-polares-practica/

syms t
A = int(4*cos(t)^2 - 1, t, -pi/3, pi/3)/2   % (rho fuera)^2 - (rho dentro)^2, por 1/2
double(A)
Vcart = integral2(@(x, y) 2 - (x.^2 + y.^2)/8, -4, 4, @(x) -sqrt(16 - x.^2), @(x) sqrt(16 - x.^2))
syms r
Vpolar = int(int((2 - r^2/8)*r, r, 0, 4), t, 0, 2*pi)
pista = int(int(r, r, 30, 36), t, 0, 2*pi)
capa = 0.05*pista
