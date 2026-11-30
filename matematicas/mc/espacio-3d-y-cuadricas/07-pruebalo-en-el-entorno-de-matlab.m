% Pruébalo en el entorno de MATLAB
% Del artículo «Espacio 3D y cuádricas — práctica con MATLAB: el plano del tejado por tres puntos, la recta que lo atraviesa y las cuádricas dibujadas con sus trazas (para girarlas hasta entenderlas)»
% https://sergiolearns.com/espacio-3d-y-cuadricas-practica/
[X, Y] = meshgrid(-2:0.2:2);
Zarriba = sqrt(1 + X.^2 + Y.^2);     % la hoja de arriba
surf(X, Y, Zarriba)
hold on
surf(X, Y, -Zarriba)                 % la hoja de abajo
title('Hiperboloide de dos hojas')
hold off
