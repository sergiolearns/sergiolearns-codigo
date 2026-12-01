% Programa 3: el jarrón, medido con regla y con fórmula, en 3D
% Del artículo «Integral definida: áreas y volúmenes de revolución — práctica con MATLAB: sumas de Riemann que se afinan, el área entre curvas que se cruzan y el jarrón girado en 3D (y la integral que daba cero)»
% https://sergiolearns.com/integral-definida-areas-y-volumenes-practica/
% Programa 3: el volumen del jarrón con medidas y con fórmula, y el dibujo en 3D
xm = 0:2:12;                        % dónde medí el radio (cm)
rm = [3 4.7 5.7 6 5.7 4.7 3];       % los radios medidos con la regla (cm)
Vtrap = pi*trapz(xm, rm.^2)         % discos con trapecios: pi * integral de R^2
syms x
g = 3 + x - x^2/12;                 % el perfil, con fórmula
Vex = double(pi*int(g^2, x, 0, 12)) % discos, exacto
litros = Vex/1000                   % 1 litro = 1000 cm^3
r = g - 1;                          % el radio interior: pared de 1 cm
hueco = double(pi*int(r^2, x, 0, 12))           % lo que cabe dentro
arcilla = double(pi*int(g^2 - r^2, x, 0, 12))   % arandelas: la pared
[X, T] = meshgrid(linspace(0, 12, 25), linspace(0, 2*pi, 30));
R = 3 + X - X.^2/12;                % el radio en cada punto de la rejilla
surf(X, R.*cos(T), R.*sin(T))       % cada x es un círculo de radio R
axis equal
xlabel('x (cm)')
