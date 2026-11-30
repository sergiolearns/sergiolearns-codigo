% Programa 4: la silla de montar y sus trazas
% Del artículo «Espacio 3D y cuádricas — práctica con MATLAB: el plano del tejado por tres puntos, la recta que lo atraviesa y las cuádricas dibujadas con sus trazas (para girarlas hasta entenderlas)»
% https://sergiolearns.com/espacio-3d-y-cuadricas-practica/
% Programa 4: el tejado de la estación, z = y^2/4 - x^2/4
[X, Y] = meshgrid(-3:0.25:3);
Z = Y.^2/4 - X.^2/4;              % el punto delante del ^: elemento a elemento
surf(X, Y, Z)
hold on
s = linspace(-3, 3, 50);
plot3(zeros(size(s)), s, s.^2/4, 'r', 'LineWidth', 2)     % traza x = 0: sube
plot3(s, zeros(size(s)), -s.^2/4, 'b', 'LineWidth', 2)    % traza y = 0: baja
xlabel('x'); ylabel('y'); zlabel('z')
title('Silla de montar y sus trazas')
hold off
