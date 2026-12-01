% Pruébalo en el entorno de MATLAB
% Del artículo «Derivadas parciales y gradiente — práctica con MATLAB: el mapa de la montaña, sus flechas y el plano que se apoya en ella (y el gradiente que salía con la fila al revés)»
% https://sergiolearns.com/derivadas-parciales-y-gradiente-practica/

syms x y
h = 20 - x^2 - 2*y^2;
gP = double(subs(gradient(h, [x y]), [x y], [1 1]))';
maxima_subida = norm(gP)
direccion = mod(atan2d(gP(2), gP(1)), 360)
fcontour(h, [-3 3 -2 2], 'LevelList', [11 14 17 19])
hold on
quiver(1, 1, gP(1), gP(2), 0.25)
axis equal
title('Curvas de nivel y gradiente en P')
