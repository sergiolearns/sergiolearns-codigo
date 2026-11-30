% Las trazas horizontales de la silla con fcontour (programa 4, segunda parte)
% Del artículo «Espacio 3D y cuádricas — práctica con MATLAB: el plano del tejado por tres puntos, la recta que lo atraviesa y las cuádricas dibujadas con sus trazas (para girarlas hasta entenderlas)»
% https://sergiolearns.com/espacio-3d-y-cuadricas-practica/
% Las trazas z = k de la silla, vistas desde arriba
syms x y
fcontour(y^2/4 - x^2/4, [-3 3 -3 3])
title('Trazas horizontales de la silla')
